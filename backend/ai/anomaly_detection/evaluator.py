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
if __name__ == "__main__":
    import joblib
    from sklearn.metrics import accuracy_score
    from backend.ai.config import ISOLATION_FOREST_PATH, SCALER_PATH, FEATURES_DATA_DIR

    X = pd.read_csv(FEATURES_DATA_DIR / "features.csv")
    y_true = pd.read_csv(FEATURES_DATA_DIR / "labels.csv").squeeze()

    model = joblib.load(ISOLATION_FOREST_PATH)
    scaler = joblib.load(SCALER_PATH)
    X_scaled = scaler.transform(X)

    raw_pred = model.predict(X_scaled)            
    y_pred = pd.Series([1 if p == -1 else 0 for p in raw_pred])

    metrics = evaluate_predictions(y_true, y_pred)
    metrics["accuracy"] = round(accuracy_score(y_true, y_pred), 4)

    print(metrics["report"])
    print({k: v for k, v in metrics.items() if k != "report"})