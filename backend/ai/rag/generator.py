"""
LLM-backed RAG generator.

Responsibilities
----------------
- Build prompts
- Call the LLM
- Handle failures gracefully
- Provide AI explanations for SentinelAI
"""

from __future__ import annotations

import logging
from typing import Any

from groq.types.chat import ChatCompletionMessageParam

from backend.ai.llm.groq_client import get_llm
from backend.ai.rag.prompts import (
    SYSTEM_PROMPT,
    build_copilot_prompt,
    build_explanation_prompt,
)
from backend.ai.schemas import Citation

logger = logging.getLogger(__name__)


# ==========================================================
# Helpers
# ==========================================================

def _messages(user_prompt: str) -> list[ChatCompletionMessageParam]:
    """Build a simple chat conversation."""

    return [
        {
            "role": "system",
            "content": SYSTEM_PROMPT,
        },
        {
            "role": "user",
            "content": user_prompt,
        },
    ]


def _normalize_context(context: list[Citation]) -> list[dict[str, Any]]:
    """Convert a list of Citation objects to a list of plain dicts.

    This helps satisfy callers that expect list[dict[str, Any]].
    """

    out: list[dict[str, Any]] = []

    for doc in context:
        if isinstance(doc, dict):
            out.append(doc)
            continue

        # pydantic models have .dict(); dataclasses have __dict__
        if hasattr(doc, "dict"):
            try:
                out.append(doc.dict())
                continue
            except Exception:
                pass

        if hasattr(doc, "__dict__"):
            out.append(dict(doc.__dict__))
            continue

        # Fallback: attempt to coerce to dict
        try:
            out.append(dict(doc))
        except Exception:
            out.append({})

    return out


def _fallback_answer(
    question: str,
    incident: dict[str, Any],
    context: list[Citation],
) -> str:
    """
    Used when the LLM is unavailable.
    """

    title = incident.get("title", "Unknown Incident")
    campaign = incident.get("campaign", "Unknown")
    techniques = incident.get("mitre_techniques", [])

    lines = [
        "# AI Copilot (Fallback Mode)",
        "",
        f"**Question:** {question}",
        f"**Incident:** {title}",
        f"**Campaign:** {campaign}",
    ]

    if techniques:
        lines.append(
            f"**MITRE Techniques:** {', '.join(techniques)}"
        )

    if context:
        lines.append("")
        lines.append("## Retrieved Intelligence")

        for doc in context[:3]:

            snippet = doc.snippet or ""

            if len(snippet) > 250:
                snippet = snippet[:250] + "..."

            lines.extend(
                [
                    "",
                    f"### {doc.source} ({doc.ref})",
                    f"**Title:** {doc.title or 'N/A'}",
                    snippet,
                ]
            )

    lines.extend(
        [
            "",
            "---",
            "⚠️ Groq LLM is currently unavailable.",
            "This response was generated directly from the retrieved knowledge base.",
        ]
    )

    return "\n".join(lines)


# ==========================================================
# Public API
# ==========================================================

def answer_copilot(
    question: str,
    incident: dict[str, Any],
    context: list[Citation],
    history: list[ChatCompletionMessageParam] | None = None,
) -> str:
    """
    Generate an AI response for the Copilot.
    """

    prompt = build_copilot_prompt(
        question=question,
        incident=incident,
        context=context,
    )

    messages: list[ChatCompletionMessageParam] = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT,
        }
    ]

    if history:
        messages.extend(history)

    messages.append(
        {
            "role": "user",
            "content": prompt,
        }
    )

    try:

        llm = get_llm()

        return llm.chat(
            messages=messages,
        )

    except Exception:

        logger.exception("Copilot generation failed")

        return _fallback_answer(
            question,
            incident,
            context,
        )


def explain_incident(
    incident: dict[str, Any],
    context: list[Citation],
) -> str:
    """
    Generate an AI explanation for an incident.
    """

    prompt = build_explanation_prompt(
        incident=incident,
        context=context,
    )

    try:

        llm = get_llm()

        return llm.chat(
            messages=_messages(prompt),
        )

    except Exception:

        logger.exception("Incident explanation failed")

        title = incident.get("title", "Unknown Incident")
        severity = incident.get("severity", "Unknown")
        campaign = incident.get("campaign", "Unknown")
        techniques = incident.get("mitre_techniques", [])

        return f"""
# Incident Summary (Fallback)

**Incident:** {title}

**Severity:** {severity}

**Campaign:** {campaign}

**Observed MITRE Techniques**

{", ".join(techniques) if techniques else "None"}

The AI explanation service is currently unavailable.

Please review the retrieved threat intelligence and mapped MITRE ATT&CK techniques manually.
""".strip()