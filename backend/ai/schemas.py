"""Pydantic schemas for AI pipeline outputs.

These shapes map directly to Developer B's IncidentDetailResponse and DB models.
Freeze changes after Day 4 integration checkpoint.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class Severity(str, Enum):
    CRITICAL = "Critical"
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"


class IncidentStatus(str, Enum):
    NEW = "new"
    INVESTIGATING = "investigating"
    CONTAINED = "contained"
    RESOLVED = "resolved"


class RecommendationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    SIMULATED = "simulated"


class ConfidenceBreakdown(BaseModel):
    overall: float = Field(ge=0.0, le=1.0)
    behavior: float = Field(ge=0.0, le=1.0)
    mitre: float = Field(ge=0.0, le=1.0)
    threat_intel: float = Field(ge=0.0, le=1.0)
    prediction: float = Field(ge=0.0, le=1.0)
    asset_criticality: float = Field(ge=0.0, le=1.0)


class AssetRef(BaseModel):
    id: str
    name: str
    criticality: str
    ip: str | None = None


class TimelineEvent(BaseModel):
    timestamp: datetime
    event: str
    source: str
    evidence_id: str | None = None


class Citation(BaseModel):
    source: str
    ref: str
    title: str | None = None
    url: str | None = None
    snippet: str | None = None
    score: float = 0.0
    content: str | None = None

    

class EvidenceItem(BaseModel):
    id: str
    type: str
    description: str
    citations: list[Citation] = Field(default_factory=list)


class MitreTechnique(BaseModel):
    id: str
    name: str
    tactic: str
    confidence: float = Field(ge=0.0, le=1.0)


class MitreMapping(BaseModel):
    techniques: list[MitreTechnique] = Field(default_factory=list)
    matrix_highlights: dict[str, str] = Field(default_factory=dict)


class ThreatIntelligence(BaseModel):
    matched_campaign: str | None = None
    confidence: float = Field(default=0.0, ge=0.0, le=1.0)
    known_targets: list[str] = Field(default_factory=list)
    references: list[Citation] = Field(default_factory=list)


class Prediction(BaseModel):
    next_step: str
    confidence: float = Field(ge=0.0, le=1.0)
    estimated_time_minutes: int = 15
    predicted_techniques: list[str] = Field(default_factory=list)


class Recommendation(BaseModel):
    id: str
    action: str
    label: str
    priority: Severity
    reason: str
    evidence_refs: list[str] = Field(default_factory=list)
    requires_approval: bool = True
    status: RecommendationStatus = RecommendationStatus.PENDING


class DecisionEngineOutput(BaseModel):
    behavior_score: float
    severity: Severity
    mitre: list[str]
    campaign: str | None = None
    prediction: str | None = None
    conflicting_evidence: bool = False

    # New fields
    explanation: str
    confidence_label: str


class AuditEntry(BaseModel):
    timestamp: datetime
    step: str
    result: str
    metadata: dict[str, Any] = Field(default_factory=dict)


class InvestigationSummary(BaseModel):
    summary: str
    campaign: str | None = None
    risk: Severity
    explanation: str


class IncidentOutput(BaseModel):
    """Full incident object produced by the AI pipeline."""

    id: str
    severity: Severity
    status: IncidentStatus = IncidentStatus.INVESTIGATING
    asset: AssetRef
    confidence: ConfidenceBreakdown
    investigation: InvestigationSummary
    timeline: list[TimelineEvent] = Field(default_factory=list)
    evidence: list[EvidenceItem] = Field(default_factory=list)
    mitre: MitreMapping = Field(default_factory=MitreMapping)
    threat_intelligence: ThreatIntelligence = Field(default_factory=ThreatIntelligence)
    prediction: Prediction | None = None
    recommendations: list[Recommendation] = Field(default_factory=list)
    decision_engine: DecisionEngineOutput
    audit_trail: list[AuditEntry] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime
    summary: str | None = None


class AnomalyOutput(BaseModel):
    event_id: str
    anomaly_score: float
    is_anomaly: bool
    features: dict[str, float] = Field(default_factory=dict)
    timestamp: datetime | None = None
    source: str | None = None


class PipelineMetrics(BaseModel):
    processing_time_seconds: float
    events_processed: int
    anomalies_detected: int
    incidents_created: int


class PipelineResult(BaseModel):
    """Return type for run_pipeline() — Developer B persists this to DB."""

    job_id: str
    incidents: list[IncidentOutput]
    anomalies: list[AnomalyOutput]
    audit_entries: list[AuditEntry]
    metrics: PipelineMetrics


class CopilotResponse(BaseModel):
    conversation_id: str
    reply: str
    citations: list[Citation] = Field(default_factory=list)
    confidence: float = Field(default=0.0, ge=0.0, le=1.0)


class SimulationResult(BaseModel):
    incident_id: str
    action_id: str
    status: str
    simulated_action: str
    impact_summary: str
    resilience_score_delta: float = 0.0


class ReportContent(BaseModel):
    incident_id: str
    report_type: str
    format: str = "markdown"
    content: str
    sections: list[str] = Field(default_factory=list)
    generated_at: datetime
