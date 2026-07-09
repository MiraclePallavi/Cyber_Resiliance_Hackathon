"""Isolation Forest training."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from backend.ai.config import (
    ENCODER_PATH,
    FEATURE_CONFIG_PATH,
    ISOLATION_FOREST_PATH,
    MODELS_DIR,
    SCALER_PATH,
)
from backend.ai.feature_engineering.extractor import load_feature_config, select_feature_matrix


def train_isolation_forest(
    features_df: pd.DataFrame,
    *,
    output_dir: Path | None = None,
    config: dict | None = None,
) -> dict:
    """Train Isolation Forest + StandardScaler and persist artifacts."""
    config = config or load_feature_config()
    output_dir = output_dir or MODELS_DIR
    output_dir.mkdir(parents=True, exist_ok=True)

    matrix, columns = select_feature_matrix(features_df.copy(), config)
    scaler = StandardScaler()
    scaled = scaler.fit_transform(matrix)

    model = IsolationForest(
        n_estimators=200,
        contamination=config.get("contamination", 0.05),
        random_state=config.get("random_state", 42),
        n_jobs=-1,
    )
    model.fit(scaled)

    joblib.dump(model, output_dir / "isolation_forest.pkl")
    joblib.dump(scaler, output_dir / "scaler.pkl")
    joblib.dump({"feature_columns": columns}, output_dir / "encoder.pkl")

    metadata = {
        **config,
        "training_samples": len(matrix),
        "feature_columns": columns,
    }
    with open(output_dir / "feature_config.json", "w", encoding="utf-8") as handle:
        json.dump(metadata, handle, indent=2)

    return {
        "model_path": str(output_dir / "isolation_forest.pkl"),
        "scaler_path": str(output_dir / "scaler.pkl"),
        "samples": len(matrix),
        "features": columns,
    }


def artifacts_exist() -> bool:
    return (
        ISOLATION_FOREST_PATH.exists()
        and SCALER_PATH.exists()
        and FEATURE_CONFIG_PATH.exists()
    )
