"""FAISS vector store wrapper."""

from __future__ import annotations

import json
from pathlib import Path

import faiss
import numpy as np

from backend.ai.config import FAISS_INDEX_PATH, KNOWLEDGE_BASE_DIR
from backend.ai.rag.embedder import embed_texts


class VectorStore:
    def __init__(self) -> None:
        self.index: faiss.IndexFlatL2 | None = None
        self.documents: list[dict] = []
        self._loaded = False

    def build_from_directory(self, source_dir: Path | None = None) -> int:
        source_dir = source_dir or KNOWLEDGE_BASE_DIR
        chunks: list[dict] = []

        for folder in ["mitre", "certin", "cve", "kev", "sigma", "apt_notes"]:
            folder_path = source_dir / folder
            if not folder_path.exists():
                continue
            for file_path in folder_path.rglob("*.md"):
                text = file_path.read_text(encoding="utf-8", errors="ignore")
                for index, chunk in enumerate(text.split("\n\n")):
                    if len(chunk.strip()) < 40:
                        continue
                    chunks.append(
                        {
                            "id": f"{folder}-{file_path.stem}-{index}",
                            "source": folder,
                            "ref": file_path.stem,
                            "text": chunk.strip(),
                        }
                    )

        if not chunks:
            return 0

        vectors = embed_texts([doc["text"] for doc in chunks]).astype("float32")
        index = faiss.IndexFlatL2(vectors.shape[1])
        index.add(vectors)

        faiss_dir = KNOWLEDGE_BASE_DIR / "faiss"
        faiss_dir.mkdir(parents=True, exist_ok=True)
        faiss.write_index(index, str(FAISS_INDEX_PATH))

        meta_path = faiss_dir / "documents.json"
        with open(meta_path, "w", encoding="utf-8") as handle:
            json.dump(chunks, handle, indent=2)

        self.index = index
        self.documents = chunks
        self._loaded = True
        return len(chunks)

    def load(self) -> bool:
        meta_path = KNOWLEDGE_BASE_DIR / "faiss" / "documents.json"
        if not FAISS_INDEX_PATH.exists() or not meta_path.exists():
            return False
        self.index = faiss.read_index(str(FAISS_INDEX_PATH))
        with open(meta_path, encoding="utf-8") as handle:
            self.documents = json.load(handle)
        self._loaded = True
        return True

    def search(self, query: str, *, top_k: int = 3) -> list[dict]:
        if not self._loaded and not self.load():
            return []
        assert self.index is not None
        query_vector = embed_texts([query]).astype("float32")
        distances, indices = self.index.search(query_vector, top_k)
        results: list[dict] = []
        for rank, idx in enumerate(indices[0]):
            if idx < 0 or idx >= len(self.documents):
                continue
            doc = dict(self.documents[idx])
            doc["score"] = float(distances[0][rank])
            results.append(doc)
        return results


_store = VectorStore()


def get_vector_store() -> VectorStore:
    return _store
