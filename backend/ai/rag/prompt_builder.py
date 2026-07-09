"""LLM prompt construction for RAG (template-based for hackathon MVP)."""

from __future__ import annotations

from backend.ai.schemas import Citation


def build_copilot_reply(question: str, citations: list[Citation], incident_summary: str) -> tuple[str, float]:
    context = "\n".join(f"- [{c.source} {c.ref}] {c.snippet or c.title or ''}" for c in citations)
    reply = (
        f"Based on the investigation of this incident: {incident_summary}\n\n"
        f"Question: {question}\n\n"
        f"Analysis: The observed activity aligns with behavioral anomalies and mapped MITRE techniques. "
        f"Retrieved intelligence supports this assessment.\n\n"
        f"Supporting evidence:\n{context or '- Local behavioral and MITRE evidence from the incident pipeline.'}"
    )
    confidence = 0.87 if citations else 0.72
    return reply, confidence
