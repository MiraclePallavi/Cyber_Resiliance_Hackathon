from fastapi import APIRouter, HTTPException
from backend.database.repositories.asset_repository import get_all, get_by_id

router = APIRouter(prefix="/assets", tags=["assets"])

@router.get("/")
def list_all(): return get_all()

@router.get("/{aid}")
def get_one(aid: str):
    doc = get_by_id(aid)
    if not doc: raise HTTPException(404, "Asset not found")
    return doc