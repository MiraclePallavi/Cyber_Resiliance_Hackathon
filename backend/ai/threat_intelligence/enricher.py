"""Threat intelligence enrichment."""

from __future__ import annotations

from backend.ai.schemas import Citation, ThreatIntelligence


CAMPAIGN_RULES = {
    "T1003": ("APT29", 0.84, ["Government", "Education", "Healthcare"]),
    "T1059": ("APT29", 0.78, ["Government", "Education"]),
    "T1021": ("APT28", 0.76, ["Government", "Defense"]),
}


def enrich_threat_intelligence(mitre_technique_ids: list[str]) -> ThreatIntelligence:
    best_campaign = None
    best_confidence = 0.0
    targets: list[str] = []
    references: list[Citation] = []

    for technique_id in mitre_technique_ids:
        if technique_id not in CAMPAIGN_RULES:
            continue
        campaign, confidence, campaign_targets = CAMPAIGN_RULES[technique_id]
        if confidence > best_confidence:
            best_campaign = campaign
            best_confidence = confidence
            targets = campaign_targets
        references.append(
            Citation(
                source="MITRE",
                ref=technique_id,
                title=f"ATT&CK Technique {technique_id}",
                url=f"https://attack.mitre.org/techniques/{technique_id}/",
            )
        )

    if best_campaign:
        references.append(
            Citation(
                source="MITRE",
                ref=best_campaign,
                title=f"{best_campaign} Group Profile",
                url="https://attack.mitre.org/groups/G0016/" if best_campaign == "APT29" else None,
            )
        )
        references.append(
            Citation(source="CERT-In", ref="CIAD-ADVISORY", title="National Critical Infrastructure Advisory")
        )

    return ThreatIntelligence(
        matched_campaign=best_campaign,
        confidence=best_confidence,
        known_targets=targets,
        references=references,
    )
