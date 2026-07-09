from fastapi import APIRouter
from backend.database.connection import ping

router = APIRouter(prefix="/health", tags=["health"])

@router.get("/")
def health_check():
    try:
        db_ok = ping()
    except Exception:
        db_ok = False
    return {"status": "ok" if db_ok else "degraded", "service": "SentiLix", "database": "connected" if db_ok else "disconnected"}