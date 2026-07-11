import json
import logging
import joblib
import pandas as pd
import numpy as np
from dataclasses import dataclass
from typing import Any
# Framework imports
from backend.ai.config import MODELS_DIR
from backend.ai.feature_engineering.extractor import select_feature_matrix, load_feature_config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class LoadedModels:
    model: Any = None
    scaler: Any = None
    config: dict | None = None

# Global singleton to keep models cached in server memory
_models = LoadedModels()

def artifacts_exist() -> bool:
    """Check if all required ML artifacts exist on the disk."""
    return (
        (MODELS_DIR / "isolation_forest.pkl").exists()
        and (MODELS_DIR / "scaler.pkl").exists()
        and (MODELS_DIR / "feature_config.json").exists()
    )

def load_models() -> LoadedModels:
    """Load model artifacts into memory safely if they exist."""
    global _models
    if _models.model is not None:
        return _models

    # If files are missing, fail gracefully instead of crashing the server
    if not artifacts_exist():
        logger.warning("⚠️ Model artifacts are missing from disk! Falling back to empty configuration.")
        try:
            _models.config = load_feature_config()
        except Exception:
            _models.config = {"feature_columns": []}
        return _models

    try:
        _models.model = joblib.load(MODELS_DIR / "isolation_forest.pkl")
        _models.scaler = joblib.load(MODELS_DIR / "scaler.pkl")
        _models.config = load_feature_config()
    except Exception as e:
        logger.error(f"❌ Failed to load ML model binaries: {e}")
        _models.model = None
        _models.scaler = None
        _models.config = {"feature_columns": []}

    return _models

def predict_anomalies(features_df: pd.DataFrame) -> pd.DataFrame:
    """Extract features, scale data, and execute live ML anomaly inference."""
    loaded = load_models()
    output_df = features_df.copy()

    # Heuristic fallback if ML models aren't ready/trained yet
    if loaded.model is None or loaded.scaler is None:
        logger.warning("⚠️ Running baseline fallback inference (no active ML model).")
        output_df["anomaly_score"] = 0.0
        output_df["is_anomaly"] = False
        return output_df

    try:
        # 1. Dynamically align data to the exact columns the model was trained on
        matrix, columns = select_feature_matrix(features_df.copy(), loaded.config)
        
        # 2. Scale the features using the trained StandardScaler
        scaled_data = loaded.scaler.transform(matrix)
        
        # 3. Generate raw anomaly scores from the Isolation Forest
        raw_scores = loaded.model.decision_function(scaled_data)
        output_df["anomaly_score"] = np.round(raw_scores, 4)
        
        # 4. Binary predictions: Sklearn outputs -1 for anomalies, 1 for normal data
        predictions = loaded.model.predict(scaled_data)
        output_df["is_anomaly"] = predictions == -1

    except Exception as e:
        logger.error(f"❌ Inference pipeline crash: {e}")
        output_df["anomaly_score"] = 0.0
        output_df["is_anomaly"] = False

    return output_df