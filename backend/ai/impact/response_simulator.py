"""Simulated SOAR response actions."""

from __future__ import annotations

from backend.ai.impact.citizen_impact import estimate_citizen_impact
from backend.ai.impact.resilience_score import compute_resilience_score
from backend.ai.schemas import SimulationResult


ACTION_LABELS = {
    "disable_account": "Account disabled (simulated)",
    "isolate_host": "Host isolated from network (simulated)",
    "block_ip": "Outbound IP blocked (simulated)",
    "monitor": "Enhanced monitoring enabled (simulated)",
}


def simulate_response(
    *,
    incident_id: str,
    action_id: str,
    action: str,
    asset_criticality: str,
    behavior_score: float,
) -> SimulationResult:
    impact = estimate_citizen_impact(asset_criticality)
    before = compute_resilience_score(behavior_score, asset_criticality)
    after = min(before + 0.25, 0.95)

    return SimulationResult(
        incident_id=incident_id,
        action_id=action_id,
        status="simulated",
        simulated_action=ACTION_LABELS.get(action, f"{action} (simulated)"),
        impact_summary=(
            f"Estimated {impact['citizens_affected']:,} citizens protected across "
            f"{', '.join(impact['services'])}."
        ),
        resilience_score_delta=round(after - before, 2),
    )
