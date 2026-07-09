"""Normalize heterogeneous security logs into a unified event format."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any

import pandas as pd


def _parse_timestamp(value: Any) -> datetime:
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value, tz=timezone.utc)
    text = str(value).replace("Z", "+00:00")
    try:
        return datetime.fromisoformat(text)
    except ValueError:
        return datetime.now(tz=timezone.utc)


def normalize_event(raw: dict[str, Any], source_type: str) -> dict[str, Any]:
    """Map a raw log record to the unified SentinelAI event schema."""
    timestamp = _parse_timestamp(
        raw.get("timestamp") or raw.get("@timestamp") or raw.get("TimeCreated")
    )

    return {
        "event_id": str(raw.get("event_id") or raw.get("EventID") or raw.get("id") or ""),
        "timestamp": timestamp.isoformat(),
        "source_type": source_type,
        "host": raw.get("host") or raw.get("Computer") or raw.get("src_host") or "unknown",
        "user": raw.get("user") or raw.get("User") or raw.get("username"),
        "process": raw.get("process") or raw.get("Image") or raw.get("process_name"),
        "command_line": raw.get("command_line") or raw.get("CommandLine"),
        "src_ip": raw.get("src_ip") or raw.get("Source IP") or raw.get("Src IP"),
        "dst_ip": raw.get("dst_ip") or raw.get("Destination IP") or raw.get("Dst IP"),
        "protocol": raw.get("protocol") or raw.get("Protocol"),
        "label": raw.get("label") or raw.get("Label"),
        "raw": raw,
    }


def normalize_dataframe(df: pd.DataFrame, source_type: str) -> pd.DataFrame:
    records = [normalize_event(row.to_dict(), source_type) for _, row in df.iterrows()]
    return pd.DataFrame(records)


def load_events_from_file(file_path: str, source_type: str) -> list[dict[str, Any]]:
    """Load and normalize events from CSV or JSON."""
    path = str(file_path)
    if path.endswith(".json"):
        with open(path, encoding="utf-8") as handle:
            payload = json.load(handle)
        if isinstance(payload, list):
            return [normalize_event(item, source_type) for item in payload]
        return [normalize_event(payload, source_type)]

    df = pd.read_csv(path)
    normalized = normalize_dataframe(df, source_type)
    return normalized.to_dict(orient="records")
