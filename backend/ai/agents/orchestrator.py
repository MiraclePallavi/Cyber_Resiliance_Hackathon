"""
Central AI orchestration pipeline.

Pipeline

Behavior
    ↓
MITRE Mapping
    ↓
Threat Intelligence Retrieval (RAG)
    ↓
LLM Explanation
    ↓
Attack Prediction
    ↓
Recommendation Generation
    ↓
Confidence Fusion
    ↓
Persist Incident
"""

from __future__ import annotations

from datetime import datetime

from backend.ai.mitre.mapper import map_behaviors
from backend.ai.prediction.engine import predict_next_step
from backend.ai.rag.generator import explain_incident
from backend.ai.rag.retriever import retrieve_context as retrieve
from backend.ai.recommendation.engine import generate_recommendations
from backend.database.repositories.incident_repository import upsert_incident


# ----------------------------------------------------------------------
# Confidence weights
# ----------------------------------------------------------------------

CONFIDENCE_WEIGHTS = {
    "behavior": 0.35,
    "mitre": 0.20,
    "rag": 0.20,
    "prediction": 0.10,
    "criticality": 0.15,
}


# ----------------------------------------------------------------------
# Pipeline
# ----------------------------------------------------------------------

def run_pipeline(incident: dict) -> dict:
    """
    Execute the complete AI analysis pipeline.
    """

    now = datetime.utcnow()

    audit_trail = list(incident.get("audit_trail", []))

    # ==============================================================
    # Behavior → MITRE
    # ==============================================================

    behaviors = incident.get(
        "detected_behaviors",
        ["powershell", "credential"],
    )

    mapped = map_behaviors(behaviors)

    mitre_ids = (
        [tech["id"] for tech in mapped]
        or incident.get("mitre_techniques", [])
    )

    mitre_confidence = min(1.0, 0.55 + 0.10 * len(mitre_ids))

    audit_trail.append(
        {
            "step": len(audit_trail) + 1,
            "agent": "mitre_agent",
            "action": "MITRE ATT&CK Mapping",
            "confidence": round(mitre_confidence, 3),
            "output": {
                "techniques": mitre_ids,
            },
            "timestamp": now.isoformat(),
        }
    )

    # ==============================================================
    # RAG Retrieval
    # ==============================================================

    query = " ".join(mitre_ids) + " " + incident.get("title", "")

    retrieved_docs = retrieve(
        query=query,
        top_k=5,
    )

    rag_confidence = 0.50

    if retrieved_docs:
        rag_confidence = max(
            0.0,min(
                1.0,
                1.0/(1.0+retrieved_docs[0].score)
            ),
        )
        

    audit_trail.append(
        {
            "step": len(audit_trail) + 1,
            "agent": "rag_agent",
            "action": "Threat Intelligence Retrieved",
            "confidence": round(rag_confidence, 3),
            "output": {
                "documents": len(retrieved_docs),
            },
            "timestamp": now.isoformat(),
        }
    )

    # ==============================================================
    # AI Explanation
    # ==============================================================

    enriched = {
        **incident,
        "mitre_techniques": mitre_ids,
    }

    explanation = explain_incident(
        enriched,
        retrieved_docs,
    )

    audit_trail.append(
        {
            "step": len(audit_trail) + 1,
            "agent": "rag_agent",
            "action": "Explanation Generated",
            "confidence": round(rag_confidence, 3),
            "output": {
                "characters": len(explanation),
            },
            "timestamp": now.isoformat(),
        }
    )

    # ==============================================================
    # Prediction
    # ==============================================================

    prediction = predict_next_step(
        mitre_techniques=mitre_ids,
        campaign=incident.get("campaign"),
    )

    audit_trail.append(
        {
            "step": len(audit_trail) + 1,
            "agent": "prediction_agent",
            "action": "Attack Progression Predicted",
            "confidence": prediction.confidence,
            "output": prediction.model_dump(),
            "timestamp": now.isoformat(),
        }
    )

    # ==============================================================
    # Recommendations
    # ==============================================================

    recommendations = generate_recommendations(
        mitre_technique_ids=mitre_ids,
        asset_criticality=incident.get(
            "asset_criticality",
            "medium",
        ),
        incident_id=incident["incident_id"],
    )

    audit_trail.append(
        {
            "step": len(audit_trail) + 1,
            "agent": "recommendation_agent",
            "action": "Response Recommendations Generated",
            "confidence": 0.90,
            "output": {
                "recommendations": len(recommendations),
            },
            "timestamp": now.isoformat(),
        }
    )

    # ==============================================================
    # Confidence Fusion
    # ==============================================================

    criticality_score = (
        1.0
        if incident.get("asset_criticality") == "critical"
        else 0.7
    )

    final_confidence = round(
        CONFIDENCE_WEIGHTS["behavior"]
        * incident.get("behavior_score", 0.70)
        + CONFIDENCE_WEIGHTS["mitre"]
        * mitre_confidence
        + CONFIDENCE_WEIGHTS["rag"]
        * rag_confidence
        + CONFIDENCE_WEIGHTS["prediction"]
        * prediction.confidence
        + CONFIDENCE_WEIGHTS["criticality"]
        * criticality_score,
        3,
    )

    # ==============================================================
    # Final Incident
    # ==============================================================

    final_incident = {
        **incident,
        "mitre_techniques": mitre_ids,
        "ai_explanation": explanation,
        "prediction": prediction.next_step,
        "prediction_confidence": prediction.confidence,
        "predicted_techniques": prediction.predicted_techniques,
        "confidence": final_confidence,
        "recommendations": [
            recommendation.model_dump()
            for recommendation in recommendations
        ],
        "audit_trail": audit_trail,
        "updated_at": now.isoformat(),
    }

    upsert_incident(final_incident)

    return final_incident