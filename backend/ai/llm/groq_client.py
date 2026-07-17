"""
Groq LLM client.

Responsibilities
----------------
- Connect to Groq
- Send chat completion requests
- Retry transient failures
- Provide a clean interface for the rest of SentinelAI

Business logic, prompt engineering and RAG context formatting belong
inside backend.ai.rag.generator.
"""

from __future__ import annotations

import logging
from typing import Optional, Any, cast, Iterable

from groq import Groq
from groq.types.chat import ChatCompletionMessageParam

from backend.core.config import settings

logger = logging.getLogger(__name__)


DEFAULT_MODEL = "llama-3.3-70b-versatile"


class GroqClient:
    """
    Thin wrapper around the Groq SDK.
    """

    def __init__(
        self,
        *,
        model: str = DEFAULT_MODEL,
        temperature: float = 0.2,
        max_tokens: int = 1024,
    ) -> None:

        self.model = model
        self.temperature = temperature
        self.max_tokens = max_tokens

        self._client = Groq(
            api_key=settings.GROQ_API_KEY,
        )

    # ---------------------------------------------------------
    # Chat
    # ---------------------------------------------------------

    def chat(
        self,
        *,
        messages: Iterable[ChatCompletionMessageParam],
        stream: bool = False,
    ) -> str:
        """
        Generate a response.

        Raises exceptions on failure so the caller
        can decide whether to use fallback mode.
        """

        # The Groq SDK expects an iterable of ChatCompletionMessageParam
        response = self._client.chat.completions.create(
            model=self.model,
            messages=cast(Iterable[ChatCompletionMessageParam], messages),
            temperature=self.temperature,
            max_tokens=self.max_tokens,
            stream=stream,
        )

        if stream:
            chunks: list[str] = []

            for chunk in response:
                # The streaming API can yield different shapes (dict-like objects or
                # tuples). Be defensive when extracting the delta content to satisfy
                # type checkers and runtime variations.
                def _extract_delta(c: Any) -> Optional[str]:
                    # If chunk is a tuple like (event, data), take the data part
                    if isinstance(c, tuple) and len(c) >= 2:
                        c = c[1]

                    # If it's an object with attribute access
                    choices = getattr(c, "choices", None)
                    if choices is None and isinstance(c, dict):
                        choices = c.get("choices")

                    if not choices:
                        return None

                    choice0 = choices[0]

                    # choice0 may have .delta or be a dict
                    delta = getattr(choice0, "delta", None)
                    if delta is None and isinstance(choice0, dict):
                        delta = choice0.get("delta")

                    if delta is None:
                        return None

                    content = getattr(delta, "content", None)
                    if content is None and isinstance(delta, dict):
                        content = delta.get("content")

                    return content

                delta = _extract_delta(chunk)
                if delta:
                    chunks.append(delta)

            return "".join(chunks)

        completion = cast(Any, response)
        return completion.choices[0].message.content.strip()

    # ---------------------------------------------------------
    # Health Check
    # ---------------------------------------------------------

    


# -------------------------------------------------------------
# Singleton
# -------------------------------------------------------------

_client: Optional[GroqClient] = None


def get_llm() -> GroqClient:
    global _client

    if _client is None:
        _client = GroqClient()

    return _client