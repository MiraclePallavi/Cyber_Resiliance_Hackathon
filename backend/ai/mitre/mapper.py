"""MITRE ATT&CK technique mapping from observed behaviors, backed by STIX JSON."""

from __future__ import annotations
import json
from pathlib import Path

from backend.ai.schemas import MitreMapping, MitreTechnique

# Global lookup dictionary for the STIX knowledge base
_lu: dict = {}

def _load():
    """Loads MITRE ATT&CK techniques from the local STIX JSON file."""
    global _lu
    if _lu: return
    
    p = Path("knowledge_base/mitre/enterprise-attack.json")
    if p.exists():
        for obj in json.load(open(p)).get("objects", []):
            if obj.get("type") != "attack-pattern": continue
            
            refs = obj.get("external_references", [])
            tid = next((r["external_id"] for r in refs if r.get("source_name") == "mitre-attack"), None)
            if not tid: continue
            
            # Extract the first tactic (kill chain phase) and format it nicely
            phases = obj.get("kill_chain_phases", [])
            tactic = phases[0]["phase_name"].replace("-", " ").title() if phases else "Unknown"
            
            # Populating fields for both old API and new event mapper compatibility
            _lu[tid] = {
                "id": tid,
                "name": obj.get("name", ""),
                "description": (obj.get("description") or "")[:400],
                "tactics": [p["phase_name"] for p in phases],  # Legacy list support
                "tactic": tactic,                              # New singular support
                "url": next((r.get("url") for r in refs if r.get("source_name") == "mitre-attack"), "")
            }
    else:
        # Fallback dictionary if the JSON file is missing
        _lu = {
            "T1059": {"id": "T1059", "name": "Command and Scripting Interpreter", "tactic": "Execution", "tactics": ["execution"], "description": "Adversaries may abuse command interpreters."},
            "T1003": {"id": "T1003", "name": "OS Credential Dumping", "tactic": "Credential Access", "tactics": ["credential-access"], "description": "Adversaries may dump credentials."},
            "T1112": {"id": "T1112", "name": "Modify Registry", "tactic": "Defense Evasion", "tactics": ["defense-evasion"], "description": "Adversaries modify the registry."},
            "T1021": {"id": "T1021", "name": "Remote Services", "tactic": "Lateral Movement", "tactics": ["lateral-movement"], "description": "Adversaries use remote services."},
            "T1048": {"id": "T1048", "name": "Exfiltration Over Alternative Protocol", "tactic": "Exfiltration", "tactics": ["exfiltration"], "description": "Adversaries exfiltrate data."}
        }

# Unified rules configuration
RULES: list[dict] = [
    {"keywords": ["powershell", "cmd", "bash", "script"], "tid": "T1059", "confidence": 0.91},
    {"keywords": ["lsass", "credential", "mimikatz", "sekurlsa"], "tid": "T1003", "confidence": 0.89},
    {"keywords": ["registry", "reg add", "run key"], "tid": "T1112", "confidence": 0.82},
    {"keywords": ["psexec", "wmi", "smb", "lateral"], "tid": "T1021", "confidence": 0.85},
    {"keywords": ["exfil", "upload", "dns tunnel"], "tid": "T1048", "confidence": 0.80},
]

# --- Functions for FastAPI Compatibility ---

def get(tid: str) -> dict:
    """Gets details for a single technique (FastAPI compatible)."""
    _load()
    return _lu.get(tid, {"id": tid, "name": "Unknown", "tactics": [], "description": "", "url": ""})

def all_techniques() -> list[dict]:
    """Lists all loaded techniques (FastAPI compatible)."""
    _load()
    return list(_lu.values())

def map_behaviors(behaviors: list[str]) -> list[dict]:
    """Maps list of string behaviors to technique definitions (FastAPI compatible)."""
    _load()
    found = set()
    for b in behaviors:
        bl = b.lower()
        for rule in RULES:
            if any(keyword in bl for keyword in rule["keywords"]):
                found.add(rule["tid"])
    return [_lu[t] for t in found if t in _lu]

# --- New Structured Event Mapping ---

def _event_text(event: dict) -> str:
    """Extracts and formats relevant text fields from an event."""
    parts = [
        str(event.get("process") or ""),
        str(event.get("command_line") or ""),
        str((event.get("raw") or {}).get("Description") or ""),
    ]
    return " ".join(parts).lower()

def map_events_to_mitre(events: list[dict]) -> MitreMapping:
    """Maps a list of security events to structured MitreMapping models."""
    _load()
    matched: dict[str, MitreTechnique] = {}
    highlights: dict[str, str] = {}

    for event in events:
        text = _event_text(event)
        for rule in RULES:
            if any(keyword in text for keyword in rule["keywords"]):
                tid = rule["tid"]
                tech_data = _lu.get(tid)
                
                if tech_data:
                    matched[tid] = MitreTechnique(
                        id=tid,
                        name=tech_data["name"],
                        tactic=tech_data["tactic"],
                        confidence=rule["confidence"],
                    )
                    tactic_key = tech_data["tactic"].lower().replace(" ", "_")
                    highlights[tactic_key] = "observed"

    if "T1003" in matched and "lateral_movement" not in highlights:
        highlights["lateral_movement"] = "predicted"

    return MitreMapping(techniques=list(matched.values()), matrix_highlights=highlights)