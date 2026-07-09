"""Resilience score computation."""

from __future__ import annotations


def compute_resilience_score(behavior_score: float, asset_criticality: str) -> float:
    base = {"critical": 0.35, "high": 0.55, "medium": 0.70, "low": 0.85}.get(asset_criticality.lower(), 0.6)
    penalty = behavior_score * 0.4
    return round(max(base - penalty, 0.05), 2)
