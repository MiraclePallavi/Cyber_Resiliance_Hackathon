"""Central AI decision engine for SentinelAI.

Responsible for:
- Computing overall AI confidence
- Determining incident severity
- Detecting conflicting evidence
- Producing an explainable decision summary
"""

from __future__ import annotations

from backend.ai.config import CONFIDENCE_WEIGHTS
from backend.ai.schemas import (
    ConfidenceBreakdown,
    DecisionEngineOutput,
    Prediction,
    Severity,
    ThreatIntelligence,
)


# -------------------------------------------------------------------
# Asset criticality mapping
# -------------------------------------------------------------------

CRITICALITY_SCORES = {
    "critical": 0.95,
    "high": 0.80,
    "medium": 0.55,
    "low": 0.30,
}


# -------------------------------------------------------------------
# Confidence label
# -------------------------------------------------------------------

def confidence_label(score: float) -> str:
    if score >= 0.90:
        return "Very High"
    if score >= 0.75:
        return "High"
    if score >= 0.55:
        return "Medium"
    if score >= 0.35:
        return "Low"
    return "Very Low"


# -------------------------------------------------------------------
# Confidence computation
# -------------------------------------------------------------------

def compute_confidence(
    behavior_score: float,
    mitre_confidence: float,
    threat_intel: ThreatIntelligence,
    prediction: Prediction | None,
    asset_criticality: str,
) -> ConfidenceBreakdown:
    """
    Compute weighted confidence across all AI modules.
    """

    asset_score = CRITICALITY_SCORES.get(
        asset_criticality.lower(),
        0.5,
    )

    prediction_score = (
        prediction.confidence
        if prediction
        else 0.5
    )

    overall = (
        CONFIDENCE_WEIGHTS["behavior"] * behavior_score
        + CONFIDENCE_WEIGHTS["mitre"] * mitre_confidence
        + CONFIDENCE_WEIGHTS["threat_intel"] * threat_intel.confidence
        + CONFIDENCE_WEIGHTS["prediction"] * prediction_score
        + CONFIDENCE_WEIGHTS["asset_criticality"] * asset_score
    )

    overall = max(0.0, min(overall, 1.0))

    return ConfidenceBreakdown(
        overall=round(overall, 2),
        behavior=round(behavior_score, 2),
        mitre=round(mitre_confidence, 2),
        threat_intel=round(threat_intel.confidence, 2),
        prediction=round(prediction_score, 2),
        asset_criticality=round(asset_score, 2),
    )


# -------------------------------------------------------------------
# Severity calculation
# -------------------------------------------------------------------

def severity_from_scores(
    confidence: ConfidenceBreakdown,
) -> Severity:
    """
    Determine incident severity using overall AI confidence.
    """

    score = confidence.overall

    if score >= 0.85:
        return Severity.CRITICAL

    if score >= 0.70:
        return Severity.HIGH

    if score >= 0.50:
        return Severity.MEDIUM

    return Severity.LOW


# -------------------------------------------------------------------
# AI explanation
# -------------------------------------------------------------------

def build_explanation(
    confidence: ConfidenceBreakdown,
    mitre_ids: list[str],
    campaign: str | None,
) -> str:
    reasons = []

    if confidence.behavior >= 0.80:
        reasons.append("strong behavioural anomaly detected")

    if confidence.mitre >= 0.80 and mitre_ids:
        reasons.append(
            f"mapped to {len(mitre_ids)} MITRE ATT&CK technique(s)"
        )

    if campaign:
        reasons.append(
            f"matched threat intelligence for {campaign}"
        )

    if confidence.prediction >= 0.80:
        reasons.append(
            "high-confidence attack progression prediction"
        )

    if not reasons:
        return (
            "Decision based on available behavioural evidence "
            "and threat intelligence."
        )

    return (
        "High confidence because "
        + ", ".join(reasons)
        + "."
    )


# -------------------------------------------------------------------
# Conflict detection
# -------------------------------------------------------------------

def detect_conflicting_evidence(
    behavior_score: float,
    mitre_ids: list[str],
    campaign: str | None,
    prediction: Prediction | None,
) -> bool:

    if behavior_score >= 0.85 and not mitre_ids:
        return True

    if prediction and prediction.confidence >= 0.85 and campaign is None:
        return True

    if behavior_score <= 0.30 and campaign:
        return True

    return False


# -------------------------------------------------------------------
# Decision output
# -------------------------------------------------------------------

def build_decision_engine_output(
    confidence: ConfidenceBreakdown,
    severity: Severity,
    mitre_ids: list[str],
    campaign: str | None,
    prediction: Prediction | None,
) -> DecisionEngineOutput:
    """
    Produce the final AI decision summary.
    """

    return DecisionEngineOutput(
        behavior_score=confidence.behavior,
        severity=severity,
        mitre=mitre_ids,
        campaign=campaign,
        prediction=prediction.next_step if prediction else None,
        conflicting_evidence=detect_conflicting_evidence(
            confidence.behavior,
            mitre_ids,
            campaign,
            prediction,
        ),
        explanation=build_explanation(
            confidence,
            mitre_ids,
            campaign,
        ),
        confidence_label=confidence_label(
            confidence.overall
        ),
    )