from fastapi import APIRouter, HTTPException
from backend.database.repositories.incident_repository import (
    get_all, get_by_id, update_status,
    approve_recommendation, reject_recommendation
)

router = APIRouter(prefix="/incidents", tags=["incidents"])

@router.get("/")
def list_all():
    return get_all()

@router.get("/{iid}")
def get_one(iid: str):
    doc = get_by_id(iid)
    if not doc:
        raise HTTPException(404, "Incident not found")
    return doc

@router.patch("/{iid}/status")
def set_status(iid: str, status: str):
    r = update_status(iid, status)
    if r.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"status": status}

@router.patch("/{iid}/recommendations/{rid}/approve")
def approve(iid: str, rid: str):
    r = approve_recommendation(iid, rid)
    if r.matched_count == 0:
        raise HTTPException(404, "Recommendation not found")
    return {
        "status": "approved",
        "matched": r.matched_count,
        "modified": r.modified_count,
    }

@router.patch("/{iid}/recommendations/{rid}/reject")
def reject(iid: str, rid: str):
    r = reject_recommendation(iid, rid)
    if r.matched_count == 0:
        raise HTTPException(404, "Recommendation not found")
    return {
        "status": "rejected",
        "matched": r.matched_count,
        "modified": r.modified_count,
    }