# SentinelAI

AI-Driven Cyber Resilience Platform for Critical National Infrastructure.

## Team Ownership

| Developer A (AI) | Developer B (Platform) |
|------------------|------------------------|
| `datasets/`, `models/`, `knowledge_base/` | `frontend/` |
| `backend/ai/`, `scripts/`, `notebooks/` | `backend/api/`, `backend/services/` |
| | `backend/database/`, `backend/core/`, `deployment/` |

## Quick Start (Developer A)

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Generate synthetic training data and train Isolation Forest
python scripts/preprocess.py --synthetic
python scripts/train.py

# Run AI pipeline smoke test
python -m backend.ai.pipeline
```

## Integration Contract

Developer B calls AI through `backend.ai` facade only:

```python
from backend.ai import load_models, run_pipeline, chat_with_copilot

load_models()
result = await run_pipeline(events=[...], asset_id="asset-001", job_id="job-001")
```

See `docs/ai_pipeline.md` for full `PipelineResult` schema.

## Datasets

Place raw datasets under `datasets/raw/` (gitignored). See `docs/datasets.md`.
