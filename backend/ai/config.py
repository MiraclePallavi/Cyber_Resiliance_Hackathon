"""Path constants for the AI layer."""

from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASETS_DIR = PROJECT_ROOT / "datasets"
MODELS_DIR = PROJECT_ROOT / "models"
KNOWLEDGE_BASE_DIR = PROJECT_ROOT / "knowledge_base"
FIXTURES_DIR = Path(__file__).resolve().parent / "fixtures"

FEATURE_CONFIG_PATH = MODELS_DIR / "feature_config.json"
ISOLATION_FOREST_PATH = MODELS_DIR / "isolation_forest.pkl"
SCALER_PATH = MODELS_DIR / "scaler.pkl"
ENCODER_PATH = MODELS_DIR / "encoder.pkl"
FAISS_INDEX_PATH = KNOWLEDGE_BASE_DIR / "faiss" / "index.faiss"

RAW_DATA_DIR = DATASETS_DIR / "raw"
PROCESSED_DATA_DIR = DATASETS_DIR / "processed"
FEATURES_DATA_DIR = DATASETS_DIR / "features"

# Decision engine weights (handbook Ch. 12)
CONFIDENCE_WEIGHTS = {
    "behavior": 0.35,
    "mitre": 0.20,
    "threat_intel": 0.20,
    "prediction": 0.10,
    "asset_criticality": 0.15,
}
