"""Model evaluation metrics."""

from __future__ import annotations

import pandas as pd
from sklearn.metrics import classification_report, f1_score, precision_score, recall_score


def evaluate_predictions(y_true: pd.Series, y_pred: pd.Series) -> dict:
    """Compute precision, recall, F1 for anomaly detection."""
    labels = y_true.astype(int)
    preds = y_pred.astype(int)
    return {
        "precision": round(float(precision_score(labels, preds, zero_division=0)), 4),
        "recall": round(float(recall_score(labels, preds, zero_division=0)), 4),
        "f1": round(float(f1_score(labels, preds, zero_division=0)), 4),
        "report": classification_report(labels, preds, zero_division=0),
    }
