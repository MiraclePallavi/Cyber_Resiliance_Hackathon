"""Weak-signal correlation — group anomalies into incidents."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

import pandas as pd


def _parse_ts(value: Any) -> datetime:
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if not value:
        return datetime.now(tz=timezone.utc)
    return datetime.fromisoformat(str(value).replace("Z", "+00:00"))


def correlate_anomalies(
    events: list[dict],
    anomaly_df: pd.DataFrame,
    *,
    window_minutes: int = 30,
    asset_id: str | None = None,
) -> list[dict]:
    """Group anomalous events by host and time window into incident candidates."""
    if anomaly_df.empty:
        return []

    anomalous_ids = set(anomaly_df.loc[anomaly_df["is_anomaly"], "event_id"].astype(str))
    flagged = [event for event in events if str(event.get("event_id")) in anomalous_ids]
    if not flagged:
        flagged = events[: min(5, len(events))]

    flagged.sort(key=lambda e: _parse_ts(e.get("timestamp")))

    groups: list[list[dict]] = []
    current: list[dict] = []
    window = timedelta(minutes=window_minutes)

    for event in flagged:
        ts = _parse_ts(event.get("timestamp"))
        if not current:
            current = [event]
            continue
        last_ts = _parse_ts(current[-1].get("timestamp"))
        same_host = event.get("host") == current[-1].get("host")
        if same_host and ts - last_ts <= window:
            current.append(event)
        else:
            groups.append(current)
            current = [event]
    if current:
        groups.append(current)

    incidents = []
    for index, group in enumerate(groups, start=1):
        incident_id = f"INC-{100 + index}"
        max_score = float(
            anomaly_df.loc[anomaly_df["event_id"].isin([e.get("event_id") for e in group]), "anomaly_score"].max()
            if not anomaly_df.empty
            else 0.75
        )
        host = group[0].get("host") or "unknown-host"
        incidents.append(
            {
                "incident_id": incident_id,
                "asset_id": asset_id or f"asset-{index:03d}",
                "asset_name": host,
                "asset_criticality": "critical" if "server" in str(host).lower() else "high",
                "events": group,
                "max_anomaly_score": max_score,
                "event_count": len(group),
            }
        )
    return incidents
