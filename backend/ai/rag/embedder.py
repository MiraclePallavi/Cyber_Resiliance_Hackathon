"""Embedding generation (lazy-loads sentence-transformers)."""

from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    import numpy as np


@lru_cache(maxsize=1)
def _get_model():
    from sentence_transformers import SentenceTransformer

    return SentenceTransformer("all-MiniLM-L6-v2")


def embed_texts(texts: list[str]) -> "np.ndarray":
    if not texts:
        import numpy as np

        return np.array([])
    model = _get_model()
    return model.encode(texts, show_progress_bar=False)
