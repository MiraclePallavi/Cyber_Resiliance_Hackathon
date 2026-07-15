from fastapi import APIRouter
from backend.ai.mitre.mapper import get, all_techniques, map_behaviors, map_events_to_mitre
from backend.ai.schemas import MitreMapping

router = APIRouter(prefix="/mitre", tags=["mitre"])

@router.get("/techniques")
def list_all(): 
    return all_techniques()[:300]

@router.get("/technique/{tid}")
def single(tid: str): 
    return get(tid)

@router.post("/map")
def map_b(behaviors: list[str]): 
    # Legacy endpoint: takes list of raw strings
    return map_behaviors(behaviors)

@router.post("/map-events", response_model=MitreMapping)
def map_events(events: list[dict]):
    # New endpoint: takes structured events and returns a typed MitreMapping
    return map_events_to_mitre(events)