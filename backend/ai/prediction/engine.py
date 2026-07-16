"""
Attack progression prediction engine.

Predicts the most likely next attacker action using:
- MITRE ATT&CK techniques
- Known threat campaigns
- Attack progression rules

Author: SentinelAI
"""

from __future__ import annotations

from backend.ai.schemas import Prediction


# ---------------------------------------------------------------------
# MITRE ATT&CK Progression Rules
# ---------------------------------------------------------------------

TECHNIQUE_PROGRESSIONS: dict[str, dict] = {

    "T1059": {
        "next_step": "Credential Access",
        "next_techniques": ["T1003", "T1110"],
        "confidence": 0.82,
        "eta": 10,
    },

    "T1003": {
        "next_step": "Lateral Movement",
        "next_techniques": ["T1021", "T1550"],
        "confidence": 0.88,
        "eta": 15,
    },

    "T1078": {
        "next_step": "Lateral Movement",
        "next_techniques": ["T1021"],
        "confidence": 0.85,
        "eta": 12,
    },

    "T1021": {
        "next_step": "Collection & Data Exfiltration",
        "next_techniques": ["T1005", "T1048"],
        "confidence": 0.79,
        "eta": 20,
    },

    "T1083": {
        "next_step": "Ransomware Preparation",
        "next_techniques": ["T1486"],
        "confidence": 0.83,
        "eta": 18,
    },

    "T1057": {
        "next_step": "Ransomware Deployment",
        "next_techniques": ["T1486"],
        "confidence": 0.80,
        "eta": 15,
    },

    "T1486": {
        "next_step": "Impact Completed",
        "next_techniques": [],
        "confidence": 0.97,
        "eta": 5,
    },

    "T0855": {
        "next_step": "Industrial Process Manipulation",
        "next_techniques": ["T0840"],
        "confidence": 0.74,
        "eta": 25,
    },

    "T0840": {
        "next_step": "Physical Process Impact",
        "next_techniques": [],
        "confidence": 0.78,
        "eta": 30,
    },
}


# ---------------------------------------------------------------------
# Campaign Intelligence
# ---------------------------------------------------------------------

CAMPAIGN_RULES = {

    "APT29": {
        "next_step": "Lateral Movement to Domain Controller",
        "confidence": 0.92,
        "eta": 15,
    },

    "BlackCat/ALPHV": {
        "next_step": "Data Encryption (Ransomware Deployment)",
        "confidence": 0.95,
        "eta": 10,
    },

    "Sandworm": {
        "next_step": "Industrial Process / SCADA Disruption",
        "confidence": 0.90,
        "eta": 20,
    },
}


# ---------------------------------------------------------------------
# Prediction Engine
# ---------------------------------------------------------------------

def predict_next_step(
    mitre_techniques: list[str],
    campaign: str | None = None,
) -> Prediction:
    """
    Predict the attacker's most likely next step.

    Priority:
        1. Campaign intelligence
        2. MITRE progression rules
        3. Default fallback
    """

    predicted_techniques: list[str] = []

    # ===============================================================
    # Campaign-aware prediction
    # ===============================================================

    if campaign and campaign in CAMPAIGN_RULES:

        campaign_info = CAMPAIGN_RULES[campaign]

        for technique in mitre_techniques:
            rule = TECHNIQUE_PROGRESSIONS.get(technique)

            if rule:
                predicted_techniques.extend(rule["next_techniques"])

        predicted_techniques = sorted(set(predicted_techniques))

        return Prediction(
            next_step=campaign_info["next_step"],
            confidence=campaign_info["confidence"],
            estimated_time_minutes=campaign_info["eta"],
            predicted_techniques=predicted_techniques,
        )

    # ===============================================================
    # Technique progression
    # ===============================================================

    best_rule: dict | None = None

    for technique in mitre_techniques:

        rule = TECHNIQUE_PROGRESSIONS.get(technique)

        if rule is None:
            continue

        predicted_techniques.extend(rule["next_techniques"])

        if (
            best_rule is None
            or rule["confidence"] > best_rule["confidence"]
        ):
            best_rule = rule

    predicted_techniques = sorted(set(predicted_techniques))

    if best_rule is not None:

        return Prediction(
            next_step=best_rule["next_step"],
            confidence=best_rule["confidence"],
            estimated_time_minutes=best_rule["eta"],
            predicted_techniques=predicted_techniques,
        )

    # ===============================================================
    # Fallback
    # ===============================================================

    return Prediction(
        next_step="Continued Reconnaissance",
        confidence=0.55,
        estimated_time_minutes=30,
        predicted_techniques=[],
    )