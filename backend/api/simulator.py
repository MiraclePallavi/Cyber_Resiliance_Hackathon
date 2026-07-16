from fastapi import APIRouter, HTTPException

from backend.ai.agents.orchestrator import run_pipeline
from backend.database.repositories.incident_repository import get_by_id

router = APIRouter(
    prefix="/simulator",
    tags=["simulator"],
)


@router.post("/replay/{incident_id}")
def replay_incident(incident_id: str):
    """
    Replay an existing incident through the complete AI pipeline.

    Useful for:
    - Demo
    - Testing
    - Benchmarking
    - Re-running analysis after updating AI models
    """

    incident = get_by_id(incident_id)

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found",
        )

    # Remove MongoDB ObjectId
    incident.pop("_id", None)

    result = run_pipeline(incident)

    return {
        "message": "Pipeline executed successfully",
        "incident_id": incident_id,
        "confidence": result["confidence"],
        "prediction": result["prediction"],
        "prediction_confidence": result["prediction_confidence"],
        "recommendations": len(result["recommendations"]),
        "mitre_techniques": result["mitre_techniques"],
        "audit_steps": len(result["audit_trail"]),
    }