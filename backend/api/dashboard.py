from fastapi import APIRouter
from backend.database.repositories.incident_repository import get_counts
from backend.database.repositories.asset_repository import get_compromised_count

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/")
def overview():
    c = get_counts()
    return {
        "active_incidents": c["total"], "critical_count": c["critical"],
        "high_count": c["high"], "medium_count": c["medium"],
        "critical_assets_compromised": get_compromised_count(),
        "avg_detection_time": "4.2 min", "avg_response_time": "12 sec",
        "threat_level": "HIGH" if c["critical"] > 0 else "MEDIUM",
        "system_health": 94, "mitre_techniques_observed": 7,
    }