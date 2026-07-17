"""
RAG retrieval.
"""

from __future__ import annotations

from backend.ai.rag.vector_store import get_vector_store
from backend.ai.schemas import Citation


def retrieve_context(
    query: str,
    *,
    top_k: int = 3,
) -> list[Citation]:
    """
    Retrieve the most relevant documents from the vector store.
    """

    store = get_vector_store()

    hits = store.search(query, top_k=top_k)

    citations: list[Citation] = []

    for hit in hits:

        text = str(hit.get("text") or "").strip()

        citations.append(
            Citation(
                source=str(hit.get("source") or "knowledge_base"),
                ref=str(hit.get("ref") or hit.get("id") or ""),
                title=hit.get("title"),
                url=hit.get("url"),
                snippet=text[:300],
                content=text,
                score=float(hit.get("score", 0.0)),
            )
        )

    return citations