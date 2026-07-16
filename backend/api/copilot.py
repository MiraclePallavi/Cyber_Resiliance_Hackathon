from fastapi import APIRouter
from pydantic import BaseModel
from backend.ai.rag.retriever import retrieve_context
from backend.ai.rag.generator import answer_copilot
from backend.database.repositories.incident_repository import get_by_id

router = APIRouter(prefix="/copilot", tags=["copilot"])

class Req(BaseModel):
    message: str
    incident_id: str = None

@router.post("/chat")
def chat(req: Req):
    inc = get_by_id(req.incident_id) or {} if req.incident_id else {}
    ctx = retrieve(req.message + " " + " ".join(inc.get("mitre_techniques",[])), top_k=5)
    ans = answer_copilot(req.message, inc, ctx)
    return {"answer": ans, "citations": [{"id":d["id"],"title":d["title"],"source":d["source"]} for d in ctx[:3]]}