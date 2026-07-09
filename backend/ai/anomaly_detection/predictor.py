"""Isolation Forest inference."""

from __future__ import annotations

from dataclasses import dataclass, field

import joblib
import numpy as np
import pandas as pd

from backend.ai.anomaly_detection.trainer import artifacts_exist
from backend.ai.config import ENCODER_PATH, FEATURE_CONFIG_PATH, ISOLATION_FOREST_PATH, SCALER_PATH
from backend.ai.feature_engineering.extractor import load_feature_config, select_feature_matrix


@dataclass
class LoadedModels:
    model: object | None = None
    scaler: object | None = None
    config: dict = field(default_factory=dict)


_models = LoadedModels()


def load_models() -> LoadedModels:
    """Load ML artifacts into memory (idempotent)."""
    global _models
    if _models.model is not None:
        return _models

    if not artifacts_exist():
        _models.config = load_feature_config()
        return _models

    _models.model = joblib.load(ISOLATION_FOREST_PATH)
    _models.scaler = joblib.load(SCALER_PATH)
    encoder = joblib.load(ENCODER_PATH) if ENCODER_PATH.exists() else {}
    _models.config = load_feature_config()
    if encoder.get("feature_columns"):
        _models.config["feature_columns"] = encoder["feature_columns"]
    return _models


def predict_anomalies(features_df: pd.DataFrame) -> pd.DataFrame:
    """Score events; falls back to heuristic scoring if model not trained."""
    if features_df.empty:
        return pd.DataFrame()

    matrix, _ = select_feature_matrix(features_df.copy())
    loaded = load_models()
    threshold = float(loaded.config.get("anomaly_threshold", -0.5))

    if loaded.model is None or loaded.scaler is None:
        # Heuristic fallback for demo before training
        heuristic = (
            matrix["powershell_invocations"] * 0.4
            + matrix["failed_auth_count"] * 0.3
            + matrix["registry_modifications"] * 0.2
            + matrix["entropy_score"] * 0.1
        )
        scores = heuristic.to_numpy()
        return pd.DataFrame(
            {
                "event_id": features_df["event_id"].tolist(),
                "anomaly_score": scores,
                "is_anomaly": scores >= 0.5,
            }
        )

    scaled = loaded.scaler.transform(matrix)
    raw_scores = loaded.model.decision_function(scaled)
    predictions = loaded.model.predict(scaled)

    return pd.DataFrame(
        {
            "event_id": features_df["event_id"].tolist(),
            "anomaly_score": np.round(raw_scores.astype(float), 4),
            "is_anomaly": (predictions == -1) | (raw_scores < threshold),
        }
    )
