from __future__ import annotations

import json
from pathlib import Path

import faiss
import numpy as np

from backend.ai.config import (
    FAISS_INDEX_PATH,
    KNOWLEDGE_BASE_DIR,
)

from backend.ai.rag.embedder import embed_texts


class VectorStore:

    def __init__(self) -> None:
        # faiss.read_index may return different Index types, use the base Index type
        self.index: faiss.Index | None = None
        self.documents: list[dict] = []
        self._loaded = False

    # --------------------------------------------------
    # Markdown ingestion
    # --------------------------------------------------

    def _load_markdown_folder(
        self,
        folder: Path,
        source: str,
    ) -> list[dict]:

        chunks = []

        for file in folder.rglob("*.md"):

            text = file.read_text(
                encoding="utf-8",
                errors="ignore",
            )

            for i, chunk in enumerate(text.split("\n\n")):

                chunk = chunk.strip()

                if len(chunk) < 40:
                    continue

                chunks.append(
                    {
                        "id": f"{source}-{file.stem}-{i}",
                        "source": source,
                        "ref": file.stem,
                        "text": chunk,
                    }
                )

        return chunks

    # --------------------------------------------------
    # MITRE ingestion
    # --------------------------------------------------

    def _load_mitre_json(
        self,
        file: Path,
    ) -> list[dict]:

        chunks = []

        data = json.loads(
            file.read_text(
                encoding="utf-8",
                errors="ignore",
            )
        )

        for obj in data.get("objects", []):

            if obj.get("type") != "attack-pattern":
                continue

            refs = obj.get(
                "external_references",
                [],
            )

            attack_ref = next(
                (
                    r
                    for r in refs
                    if r.get("source_name")
                    == "mitre-attack"
                ),
                None,
            )

            if attack_ref is None:
                continue

            tid = attack_ref.get("external_id")

            if not tid:
                continue

            tactics = ", ".join(
                phase.get("phase_name", "")
                for phase in obj.get(
                    "kill_chain_phases",
                    [],
                )
            )

            text = f"""
Technique ID: {tid}

Technique:
{obj.get("name","")}

Description:
{obj.get("description","")}

Tactics:
{tactics}
"""

            chunks.append(
                {
                    "id": tid,
                    "source": "mitre",
                    "ref": tid,
                    "text": text.strip(),
                }
            )

        return chunks

    # --------------------------------------------------
    # Build Index
    # --------------------------------------------------

    def build_from_directory(
        self,
        source_dir: Path | None = None,
    ) -> int:

        source_dir = source_dir or KNOWLEDGE_BASE_DIR

        chunks = []

        # MITRE

        mitre_json = (
            source_dir
            / "mitre"
            / "enterprise-attack.json"
        )

        if mitre_json.exists():

            chunks.extend(
                self._load_mitre_json(
                    mitre_json
                )
            )

        # Markdown KB

        folders = [
            "certin",
            "cve",
            "kev",
            "sigma",
            "apt_notes",
        ]

        for folder in folders:

            path = source_dir / folder

            if not path.exists():
                continue

            chunks.extend(
                self._load_markdown_folder(
                    path,
                    folder,
                )
            )

        if not chunks:
            return 0

        vectors = embed_texts(
            [c["text"] for c in chunks]
        ).astype("float32")

        self.index = faiss.IndexFlatL2(
            vectors.shape[1]
        )

        self.index.add(vectors)

        faiss_dir = source_dir / "faiss"

        faiss_dir.mkdir(
            parents=True,
            exist_ok=True,
        )

        faiss.write_index(
            self.index,
            str(FAISS_INDEX_PATH),
        )

        with open(
            faiss_dir / "documents.json",
            "w",
            encoding="utf-8",
        ) as f:

            json.dump(
                chunks,
                f,
                indent=2,
                ensure_ascii=False,
            )

        self.documents = chunks
        self._loaded = True

        return len(chunks)

    # --------------------------------------------------

    def load(self) -> bool:

        meta = (
            KNOWLEDGE_BASE_DIR
            / "faiss"
            / "documents.json"
        )

        if (
            not FAISS_INDEX_PATH.exists()
            or not meta.exists()
        ):
            return False

        self.index = faiss.read_index(
            str(FAISS_INDEX_PATH)
        )

        with open(
            meta,
            encoding="utf-8",
        ) as f:

            self.documents = json.load(f)

        self._loaded = True

        return True

    # --------------------------------------------------

    def search(
        self,
        query: str,
        *,
        top_k: int = 3,
    ) -> list[dict]:

        if (
            not self._loaded
            and not self.load()
        ):
            return []

        assert self.index is not None

        query_vector = embed_texts(
            [query]
        ).astype("float32")

        distances, indices = self.index.search(
            query_vector,
            top_k,
        )

        results = []

        for rank, idx in enumerate(indices[0]):

            if idx < 0:
                continue

            if idx >= len(self.documents):
                continue

            doc = dict(self.documents[idx])

            doc["score"] = float(
                distances[0][rank]
            )

            results.append(doc)

        return results


_store = VectorStore()


def get_vector_store() -> VectorStore:
    return _store