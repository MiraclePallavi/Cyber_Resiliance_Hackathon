"""Text chunking for RAG."""

from __future__ import annotations


def chunk_text(text: str, *, chunk_size: int = 500, overlap: int = 50) -> list[str]:
    if not text:
        return []
    chunks: list[str] = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end].strip())
        start = end - overlap
    return [chunk for chunk in chunks if chunk]
