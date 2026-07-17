"""
Replay Recorder

Collects execution events while the AI pipeline runs.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from time import perf_counter
from typing import Any


@dataclass
class ReplayStep:
    step: str
    status: str
    duration_ms: int
    details: dict[str, Any] = field(default_factory=dict)


class ReplayRecorder:

    def __init__(self):
        self._pipeline: list[ReplayStep] = []
        self._start: float | None = None
        self._current: str | None = None

    def start(self, name: str):

        self._current = name
        self._start = perf_counter()

    def finish(
        self,
        *,
        details: dict[str, Any] | None = None,
        status: str = "completed",
    ):

        if self._start is None or self._current is None:
            return

        duration = int((perf_counter() - self._start) * 1000)

        self._pipeline.append(
            ReplayStep(
                step=self._current,
                status=status,
                duration_ms=duration,
                details=details or {},
            )
        )

        self._start = None
        self._current = None

    @property
    def pipeline(self):

        return [
            {
                "step": s.step,
                "status": s.status,
                "duration_ms": s.duration_ms,
                "details": s.details,
            }
            for s in self._pipeline
        ]