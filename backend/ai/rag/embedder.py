"""
Embedding generation (lazy-loads sentence-transformers).
"""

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
    import numpy as np

    if not texts:
        return np.array([], dtype=np.float32)

    model = _get_model()

    embeddings = model.encode(
        texts,
        show_progress_bar=False,
        convert_to_numpy=True,      # <-- Important
        normalize_embeddings=True,  # Optional but recommended for cosine similarity
    )

    return np.asarray(embeddings, dtype=np.float32)