"""RAG retrieval."""

from __future__ import annotations

from backend.ai.rag.vector_store import get_vector_store
from backend.ai.schemas import Citation


def retrieve_context(query: str, *, top_k: int = 3) -> list[Citation]:
    store = get_vector_store()
    hits = store.search(query, top_k=top_k)
    citations: list[Citation] = []
    for hit in hits:
        citations.append(
            Citation(
                source=str(hit.get("source") or "knowledge_base"),
                ref=str(hit.get("ref") or hit.get("id") or ""),
                snippet=str(hit.get("text") or "")[:280],
                score=float(hit.get("score", 0.0)),
            )
        )
    return citations

        
