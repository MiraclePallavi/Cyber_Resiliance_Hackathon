from fastapi import APIRouter, UploadFile, File, HTTPException
import pandas as pd, io

router = APIRouter(prefix="/upload", tags=["upload"])

@router.post("/logs")
async def upload(file: UploadFile = File(...)):
    if not file.filename.endswith((".csv",".json",".log")):
        raise HTTPException(400, "Only CSV/JSON/LOG accepted")
    try:
        df = pd.read_csv(io.BytesIO(await file.read()))
    except Exception as e:
        raise HTTPException(400, str(e))
    return {"filename": file.filename, "rows": len(df), "columns": list(df.columns), "status": "queued"}
