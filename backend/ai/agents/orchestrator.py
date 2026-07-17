"""
Central AI orchestration pipeline.

Pipeline

Behavior Analysis
        ↓
MITRE ATT&CK Mapping
        ↓
Threat Intelligence Retrieval (RAG)
        ↓
AI Explanation
        ↓
Attack Progression Prediction
        ↓
Response Recommendation Generation
        ↓
Decision Engine
        ↓
Persist Incident
"""

from __future__ import annotations

from datetime import datetime

from backend.ai.mitre.mapper import map_behaviors
from backend.ai.prediction.engine import predict_next_step
from backend.ai.rag.generator import explain_incident
from backend.ai.rag.retriever import retrieve_context
from backend.ai.recommendation.engine import generate_recommendations
from backend.ai.replay.recorder import ReplayRecorder

from backend.ai.explainability.decision_engine import (
    build_decision_engine_output,
    compute_confidence,
    severity_from_scores,
)

from backend.ai.schemas import (
    ThreatIntelligence,
)

from backend.database.repositories.incident_repository import (
    upsert_incident,
)

# ============================================================
# Helpers
# ============================================================

DEFAULT_BEHAVIORS = [
    "powershell",
    "credential",
]


def _append_audit(
    audit_trail: list,
    *,
    agent: str,
    action: str,
    confidence: float,
    output: dict,
    timestamp: str,
) -> None:
    """
    Append a standardized audit entry.
    """

    audit_trail.append(
        {
            "step": len(audit_trail) + 1,
            "agent": agent,
            "action": action,
            "confidence": round(confidence, 3),
            "output": output,
            "timestamp": timestamp,
        }
    )


def _estimate_mitre_confidence(
    technique_count: int,
) -> float:
    """
    Simple heuristic until a learned confidence model exists.
    """

    return min(
        1.0,
        0.55 + technique_count * 0.10,
    )


def _estimate_rag_confidence(
    retrieved_docs,
) -> float:
    """
    Estimate confidence of retrieved intelligence.

    NOTE:
    This intentionally does NOT interpret FAISS
    distances as probabilities.
    """

    if not retrieved_docs:
        return 0.50

    if len(retrieved_docs) >= 5:
        return 0.90

    if len(retrieved_docs) >= 3:
        return 0.85

    return 0.75


# ============================================================
# Main Pipeline
# ============================================================

def run_pipeline(
    incident: dict,
    recorder: ReplayRecorder | None = None,
) -> dict:
    """
    Execute the complete SentinelAI pipeline.

    When a ReplayRecorder is supplied,
    every AI stage is recorded for the
    Attack Replay Simulator.

    Existing endpoints remain unaffected.
    """

    now = datetime.utcnow()

    audit_trail = list(
        incident.get(
            "audit_trail",
            [],
        )
    )

    # ============================================================
    # Behavior Analysis + MITRE Mapping
    # ============================================================

    if recorder:
        recorder.start("Behavior Analysis")

    behaviors = incident.get(
        "detected_behaviors",
        DEFAULT_BEHAVIORS,
    )

    mapped = map_behaviors(
        behaviors,
    )

    mitre_ids = (
        [technique["id"] for technique in mapped]
        or incident.get(
            "mitre_techniques",
            [],
        )
    )

    mitre_confidence = _estimate_mitre_confidence(
        len(mitre_ids),
    )

    _append_audit(
        audit_trail,
        agent="mitre_agent",
        action="MITRE ATT&CK Mapping",
        confidence=mitre_confidence,
        output={
            "behaviors": behaviors,
            "techniques": mitre_ids,
        },
        timestamp=now.isoformat(),
    )

    if recorder:
        recorder.finish(
            details={
                "behaviors": behaviors,
                "mitre_techniques": mitre_ids,
                "confidence": round(
                    mitre_confidence,
                    3,
                ),
            }
        )

    # ============================================================
    # Threat Intelligence Retrieval (RAG)
    # ============================================================
        if recorder:

            recorder.start("Threat Intelligence Retrieval")

    query = (
        " ".join(mitre_ids)
        + " "
        + incident.get("title", "")
    ).strip()

    retrieved_docs = retrieve_context(
        query=query,
        top_k=5,
    )

    rag_confidence = _estimate_rag_confidence(
        retrieved_docs,
    )

    _append_audit(
        audit_trail,
        agent="rag_agent",
        action="Threat Intelligence Retrieved",
        confidence=rag_confidence,
        output={
            "documents": len(retrieved_docs),
            "query": query,
        },
        timestamp=now.isoformat(),
    )

    if recorder:
        recorder.finish(
            details={
                "query": query,
                "documents": len(retrieved_docs),
                "confidence": round(
                    rag_confidence,
                    3,
                ),
            }
        )

    # ============================================================
    # AI Explanation
    # ============================================================

    if recorder:
        recorder.start("AI Explanation")

    enriched_incident = {
        **incident,
        "mitre_techniques": mitre_ids,
    }

    explanation = explain_incident(
        enriched_incident,
        retrieved_docs,
    )

    _append_audit(
        audit_trail,
        agent="rag_agent",
        action="AI Explanation Generated",
        confidence=rag_confidence,
        output={
            "characters": len(explanation),
        },
        timestamp=now.isoformat(),
    )

    if recorder:
        recorder.finish(
            details={
                "model": "llama-3.3-70b",
                "characters": len(explanation),
                "sources_used": len(retrieved_docs),
            }
        )

    # ============================================================
    # Attack Progression Prediction
    # ============================================================

    if recorder:
        recorder.start("Attack Progression Prediction")

    prediction = predict_next_step(
        mitre_techniques=mitre_ids,
        campaign=incident.get(
            "campaign",
        ),
    )

    _append_audit(
        audit_trail,
        agent="prediction_agent",
        action="Attack Progression Predicted",
        confidence=prediction.confidence,
        output=prediction.model_dump(),
        timestamp=now.isoformat(),
    )

    if recorder:
        recorder.finish(
            details={
                "prediction": prediction.next_step,
                "confidence": round(
                    prediction.confidence,
                    3,
                ),
                "predicted_techniques": prediction.predicted_techniques,
            }
        )

    # ============================================================
    # Recommendation Engine
    # ============================================================

    if recorder:
        recorder.start("Recommendation Engine")

    recommendations = generate_recommendations(
        mitre_technique_ids=mitre_ids,
        asset_criticality=incident.get(
            "asset_criticality",
            "medium",
        ),
        incident_id=incident["incident_id"],
    )

    _append_audit(
        audit_trail,
        agent="recommendation_agent",
        action="Response Recommendations Generated",
        confidence=0.90,
        output={
            "recommendations": len(recommendations),
        },
        timestamp=now.isoformat(),
    )

    if recorder:
        recorder.finish(
            details={
                "generated": len(recommendations),
                "asset_criticality": incident.get(
                    "asset_criticality",
                    "medium",
                ),
            }
        )

    # ============================================================
    # Decision Engine
    # ============================================================
    if recorder:
     
     recorder.start("Decision Engine")

    threat_intel = ThreatIntelligence(
        matched_campaign=incident.get("campaign"),
        confidence=rag_confidence,
        known_targets=[],
        references=retrieved_docs,
    )

    confidence = compute_confidence(
        behavior_score=incident.get(
            "behavior_score",
            0.70,
        ),
        mitre_confidence=mitre_confidence,
        threat_intel=threat_intel,
        prediction=prediction,
        asset_criticality=incident.get(
            "asset_criticality",
            "medium",
        ),
    )

    severity = severity_from_scores(
        confidence,
    )

    decision = build_decision_engine_output(
        confidence=confidence,
        severity=severity,
        mitre_ids=mitre_ids,
        campaign=incident.get("campaign"),
        prediction=prediction,
    )

    _append_audit(
        audit_trail,
        agent="decision_engine",
        action="Risk Assessment Completed",
        confidence=confidence.overall,
        output={
            "severity": severity.value,
            "confidence": confidence.overall,
            "confidence_label": decision.confidence_label,
            "conflicting_evidence": decision.conflicting_evidence,
        },
        timestamp=now.isoformat(),
    )

    if recorder:
        recorder.finish(
            details={
                "severity": severity.value,
                "overall_confidence": round(
                    confidence.overall,
                    3,
                ),
                "confidence_label": decision.confidence_label,
                "campaign": incident.get("campaign"),
            }
        )

    # ============================================================
    # Build Final Incident
    # ============================================================
        final_incident = {
        **incident,

        # ------------------------------------------------
        # Decision Engine Output
        # ------------------------------------------------
        "severity": severity.value,
        "confidence": confidence.overall,
        "confidence_breakdown": confidence.model_dump(),
        "decision": decision.model_dump(),

        # ------------------------------------------------
        # AI Explanation
        # ------------------------------------------------
        "ai_explanation": explanation,

        # ------------------------------------------------
        # MITRE
        # ------------------------------------------------
        "mitre_techniques": mitre_ids,

        # ------------------------------------------------
        # Prediction
        # ------------------------------------------------
        "prediction": prediction.next_step,
        "prediction_confidence": prediction.confidence,
        "predicted_techniques": prediction.predicted_techniques,

        # ------------------------------------------------
        # Recommendations
        # ------------------------------------------------
        "recommendations": [
            recommendation.model_dump()
            for recommendation in recommendations
        ],

        # ------------------------------------------------
        # Audit Trail
        # ------------------------------------------------
        "audit_trail": audit_trail,

        # ------------------------------------------------
        # Metadata
        # ------------------------------------------------
        "updated_at": now.isoformat(),
    }

    # ============================================================
    # Replay Timeline (only for simulator)
    # ============================================================

    if recorder:
        final_incident["pipeline"] = recorder.pipeline

    # ============================================================
    # Persist Incident
    # ============================================================

    upsert_incident(
        final_incident,
    )

    return final_incident