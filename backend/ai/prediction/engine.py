"""Attack progression prediction."""

from __future__ import annotations

from backend.ai.schemas import Prediction


NEXT_STEP_MAP = {
    "T1003": ("Lateral Movement", 0.88, 15),
    "T1059": ("Credential Dumping", 0.82, 10),
    "T1021": ("Data Exfiltration", 0.79, 20),
    "T1112": ("Persistence Establishment", 0.74, 25),
}


def predict_next_step(mitre_technique_ids: list[str]) -> Prediction:
    for technique_id in mitre_technique_ids:
        if technique_id in NEXT_STEP_MAP:
            step, confidence, minutes = NEXT_STEP_MAP[technique_id]
            return Prediction(next_step=step, confidence=confidence, estimated_time_minutes=minutes)
    return Prediction(next_step="Reconnaissance", confidence=0.55, estimated_time_minutes=30)
