"""Impact analysis package."""

from backend.ai.impact.response_simulator import simulate_response
from backend.ai.impact.resilience_score import compute_resilience_score

__all__ = ["compute_resilience_score", "simulate_response"]
