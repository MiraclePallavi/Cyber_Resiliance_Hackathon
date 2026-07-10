from fastapi import APIRouter
from backend.database.collections import vulnerabilities_col, fix_ids

router = APIRouter(prefix="/vulnerabilities", tags=["vulnerabilities"])

@router.get("/")
def list_all():
    return fix_ids(list(vulnerabilities_col.find().sort("risk_score", -1)))