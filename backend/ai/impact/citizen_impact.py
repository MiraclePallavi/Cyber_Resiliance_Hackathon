"""Citizen impact and resilience scoring."""

from __future__ import annotations

CRITICALITY_IMPACT = {
    "critical": {"citizens_affected": 500_000, "services": ["Healthcare", "Education", "Government Portal"]},
    "high": {"citizens_affected": 50_000, "services": ["Regional Services"]},
    "medium": {"citizens_affected": 5_000, "services": ["Departmental Systems"]},
    "low": {"citizens_affected": 500, "services": ["Internal Tools"]},
}


def estimate_citizen_impact(asset_criticality: str) -> dict:
    return CRITICALITY_IMPACT.get(asset_criticality.lower(), CRITICALITY_IMPACT["medium"])
