"""Evidence-backed response recommendations."""

from __future__ import annotations

from backend.ai.schemas import Recommendation, Severity


def generate_recommendations(
    mitre_technique_ids: list[str],
    asset_criticality: str,
    *,
    incident_id: str,
) -> list[Recommendation]:
    recs: list[Recommendation] = []
    criticality = asset_criticality.lower()

    if "T1003" in mitre_technique_ids:
        recs.append(
            Recommendation(
                id=f"rec-{incident_id}-001",
                action="disable_account",
                label="Disable compromised account",
                priority=Severity.CRITICAL if criticality == "critical" else Severity.HIGH,
                reason="Credential theft observed on asset",
                evidence_refs=["T1003"],
                requires_approval=True,
            )
        )
    if "T1059" in mitre_technique_ids:
        recs.append(
            Recommendation(
                id=f"rec-{incident_id}-002",
                action="isolate_host",
                label="Isolate endpoint from network",
                priority=Severity.CRITICAL if criticality == "critical" else Severity.HIGH,
                reason="Suspicious script execution detected",
                evidence_refs=["T1059"],
                requires_approval=True,
            )
        )
    if "T1021" in mitre_technique_ids or "T1048" in mitre_technique_ids:
        recs.append(
            Recommendation(
                id=f"rec-{incident_id}-003",
                action="block_ip",
                label="Block suspicious outbound connections",
                priority=Severity.HIGH,
                reason="Potential lateral movement or exfiltration",
                evidence_refs=[tid for tid in mitre_technique_ids if tid in {"T1021", "T1048"}],
                requires_approval=True,
            )
        )

    if not recs:
        recs.append(
            Recommendation(
                id=f"rec-{incident_id}-000",
                action="monitor",
                label="Increase monitoring on asset",
                priority=Severity.MEDIUM,
                reason="Behavioral anomaly detected without high-confidence technique mapping",
                evidence_refs=[],
                requires_approval=False,
            )
        )
    return recs
