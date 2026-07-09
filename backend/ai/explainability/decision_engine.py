"""Weighted confidence and decision engine (handbook Ch. 12)."""

from __future__ import annotations

from backend.ai.config import CONFIDENCE_WEIGHTS
from backend.ai.schemas import (
    ConfidenceBreakdown,
    DecisionEngineOutput,
    Prediction,
    Severity,
    ThreatIntelligence,
)


CRITICALITY_SCORES = {
    "critical": 0.95,
    "high": 0.80,
    "medium": 0.55,
    "low": 0.30,
}


def compute_confidence(
    behavior_score: float,
    mitre_confidence: float,
    threat_intel: ThreatIntelligence,
    prediction: Prediction | None,
    asset_criticality: str,
) -> ConfidenceBreakdown:
    asset_score = CRITICALITY_SCORES.get(asset_criticality.lower(), 0.5)
    prediction_score = prediction.confidence if prediction else 0.5

    overall = (
        CONFIDENCE_WEIGHTS["behavior"] * behavior_score
        + CONFIDENCE_WEIGHTS["mitre"] * mitre_confidence
        + CONFIDENCE_WEIGHTS["threat_intel"] * threat_intel.confidence
        + CONFIDENCE_WEIGHTS["prediction"] * prediction_score
        + CONFIDENCE_WEIGHTS["asset_criticality"] * asset_score
    )

    return ConfidenceBreakdown(
        overall=round(min(max(overall, 0.0), 1.0), 2),
        behavior=round(behavior_score, 2),
        mitre=round(mitre_confidence, 2),
        threat_intel=round(threat_intel.confidence, 2),
        prediction=round(prediction_score, 2),
        asset_criticality=round(asset_score, 2),
    )


def severity_from_scores(behavior_score: float, asset_criticality: str) -> Severity:
    asset_score = CRITICALITY_SCORES.get(asset_criticality.lower(), 0.5)
    risk = behavior_score * asset_score
    if risk >= 0.75:
        return Severity.CRITICAL
    if risk >= 0.55:
        return Severity.HIGH
    if risk >= 0.35:
        return Severity.MEDIUM
    return Severity.LOW


def build_decision_engine_output(
    behavior_score: float,
    severity: Severity,
    mitre_ids: list[str],
    campaign: str | None,
    prediction: Prediction | None,
) -> DecisionEngineOutput:
    behavior_high = behavior_score >= 0.7
    mitre_low = len(mitre_ids) == 0
    intel_high = campaign is not None
    conflicting = behavior_high and mitre_low and intel_high

    return DecisionEngineOutput(
        behavior_score=round(behavior_score, 2),
        severity=severity,
        mitre=mitre_ids,
        campaign=campaign,
        prediction=prediction.next_step if prediction else None,
        conflicting_evidence=conflicting,
    )
