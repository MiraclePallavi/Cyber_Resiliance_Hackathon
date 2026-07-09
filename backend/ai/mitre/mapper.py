"""MITRE ATT&CK technique mapping from observed behaviors."""

from __future__ import annotations

from backend.ai.schemas import MitreMapping, MitreTechnique


RULES: list[dict] = [
    {
        "keywords": ["powershell", "cmd", "bash", "script"],
        "technique": ("T1059", "Command and Scripting Interpreter", "Execution"),
        "confidence": 0.91,
    },
    {
        "keywords": ["lsass", "credential", "mimikatz", "sekurlsa"],
        "technique": ("T1003", "OS Credential Dumping", "Credential Access"),
        "confidence": 0.89,
    },
    {
        "keywords": ["registry", "reg add", "run key"],
        "technique": ("T1112", "Modify Registry", "Defense Evasion"),
        "confidence": 0.82,
    },
    {
        "keywords": ["psexec", "wmi", "smb", "lateral"],
        "technique": ("T1021", "Remote Services", "Lateral Movement"),
        "confidence": 0.85,
    },
    {
        "keywords": ["exfil", "upload", "dns tunnel"],
        "technique": ("T1048", "Exfiltration Over Alternative Protocol", "Exfiltration"),
        "confidence": 0.80,
    },
]


def _event_text(event: dict) -> str:
    parts = [
        str(event.get("process") or ""),
        str(event.get("command_line") or ""),
        str((event.get("raw") or {}).get("Description") or ""),
    ]
    return " ".join(parts).lower()


def map_events_to_mitre(events: list[dict]) -> MitreMapping:
    matched: dict[str, MitreTechnique] = {}
    highlights: dict[str, str] = {}

    for event in events:
        text = _event_text(event)
        for rule in RULES:
            if any(keyword in text for keyword in rule["keywords"]):
                tid, name, tactic = rule["technique"]
                matched[tid] = MitreTechnique(
                    id=tid,
                    name=name,
                    tactic=tactic,
                    confidence=rule["confidence"],
                )
                highlights[tactic.lower().replace(" ", "_")] = "observed"

    if "T1003" in matched and "lateral_movement" not in highlights:
        highlights["lateral_movement"] = "predicted"

    return MitreMapping(techniques=list(matched.values()), matrix_highlights=highlights)
