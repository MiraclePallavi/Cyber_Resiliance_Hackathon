"""Feature extraction for behavioral anomaly detection."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

from backend.ai.config import FEATURE_CONFIG_PATH


def load_feature_config(path: Path | None = None) -> dict:
    config_path = path or FEATURE_CONFIG_PATH
    with open(config_path, encoding="utf-8") as handle:
        return json.load(handle)


def _safe_float(value: object, default: float = 0.0) -> float:
    try:
        if value is None or (isinstance(value, float) and np.isnan(value)):
            return default
        return float(value)
    except (TypeError, ValueError):
        return default


def extract_features_from_events(events: list[dict]) -> pd.DataFrame:
    """Extract behavioral features from normalized events.

    Uses heuristics when raw telemetry fields are sparse (demo / partial logs).
    """
    if not events:
        return pd.DataFrame()

    rows: list[dict] = []
    for event in events:
        raw = event.get("raw") or {}
        command_line = str(event.get("command_line") or raw.get("CommandLine") or "")
        process = str(event.get("process") or "")

        rows.append(
            {
                "event_id": event.get("event_id") or "",
                "timestamp": event.get("timestamp"),
                "source_type": event.get("source_type"),
                "duration": _safe_float(raw.get("duration") or raw.get("Flow Duration"), 0.0),
                "src_bytes": _safe_float(raw.get("src_bytes") or raw.get("Total Fwd Packets"), 0.0),
                "dst_bytes": _safe_float(raw.get("dst_bytes") or raw.get("Total Backward Packets"), 0.0),
                "packet_count": _safe_float(raw.get("packet_count"), 1.0),
                "failed_auth_count": _safe_float(
                    raw.get("failed_auth_count"),
                    1.0 if "failed" in command_line.lower() else 0.0,
                ),
                "unique_dest_ips": _safe_float(raw.get("unique_dest_ips"), 1.0),
                "process_spawn_count": _safe_float(
                    raw.get("process_spawn_count"),
                    1.0 if process else 0.0,
                ),
                "registry_modifications": _safe_float(
                    raw.get("registry_modifications"),
                    1.0 if "registry" in command_line.lower() else 0.0,
                ),
                "powershell_invocations": _safe_float(
                    raw.get("powershell_invocations"),
                    1.0 if "powershell" in process.lower() or "powershell" in command_line.lower() else 0.0,
                ),
                "entropy_score": _safe_float(raw.get("entropy_score"), min(len(set(command_line)) / 20.0, 1.0)),
            }
        )

    return pd.DataFrame(rows)


def select_feature_matrix(features_df: pd.DataFrame, config: dict | None = None) -> tuple[pd.DataFrame, list[str]]:
    config = config or load_feature_config()
    columns = config["feature_columns"]
    missing = [col for col in columns if col not in features_df.columns]
    for col in missing:
        features_df[col] = 0.0
    return features_df[columns].fillna(0.0), columns
