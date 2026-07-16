from __future__ import annotations

from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel

from backend.ai.rag.generator import answer_copilot
from backend.ai.rag.retriever import retrieve_context
from backend.database.repositories.incident_repository import get_by_id

router = APIRouter(
    prefix="/copilot",
    tags=["copilot"],
)


class CopilotRequest(BaseModel):
    message: str
    incident_id: Optional[str] = None


@router.post("/chat")
def chat(request: CopilotRequest):
    """
    AI Copilot endpoint.

    Uses:
    - Incident context
    - MITRE techniques
    - RAG knowledge base
    """

    incident = {}

    if request.incident_id:
        incident = get_by_id(request.incident_id) or {}

    mitre_query = " ".join(
        incident.get("mitre_techniques", [])
    )

    query = f"{request.message} {mitre_query}".strip()

    citations = retrieve_context(
        query=query,
        top_k=5,
    )

    answer = answer_copilot(
        request.message,
        incident,
        citations,
    )

    return {
        "answer": answer,
        "citations": [
            {
                "source": citation.source,
                "reference": citation.ref,
                "snippet": citation.snippet,
                "score": getattr(citation, "score", None),
            }
            for citation in citations[:3]
        ],
    }