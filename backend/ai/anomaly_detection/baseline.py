"""Behavioral baseline statistics."""

from __future__ import annotations

import pandas as pd


def compute_baseline(features_df: pd.DataFrame) -> dict:
    if features_df.empty:
        return {}
    numeric = features_df.select_dtypes(include="number")
    return {
        "sample_count": len(features_df),
        "means": numeric.mean().round(4).to_dict(),
        "stds": numeric.std().fillna(0).round(4).to_dict(),
    }
