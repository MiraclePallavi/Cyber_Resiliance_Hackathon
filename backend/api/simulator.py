from fastapi import APIRouter, HTTPException

from backend.ai.agents.orchestrator import run_pipeline
from backend.ai.replay.recorder import ReplayRecorder
from backend.database.repositories.incident_repository import get_by_id

router = APIRouter(
    prefix="/simulator",
    tags=["Simulator"],
)


@router.post("/replay/{incident_id}")
def replay_incident(incident_id: str):

    incident = get_by_id(incident_id)

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found",
        )

    incident.pop("_id", None)

    recorder = ReplayRecorder()

    result = run_pipeline(
        incident=incident,
        recorder=recorder,
    )

    return {
        "message": "Replay completed",

        "incident_id": incident_id,

        "prediction": result["prediction"],

        "confidence": result["confidence"],

        "prediction_confidence": result["prediction_confidence"],

        "recommendations": result["recommendations"],

        "mitre_techniques": result["mitre_techniques"],

        "pipeline": result["pipeline"],

        "audit_trail": result["audit_trail"],

        "summary": {
            "steps": len(result["pipeline"]),
            "audit_steps": len(result["audit_trail"]),
        },
    }