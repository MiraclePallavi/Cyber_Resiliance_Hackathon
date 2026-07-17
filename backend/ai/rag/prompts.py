"""
Prompt templates for SentinelAI.

Responsible ONLY for prompt engineering.
No API calls.
No business logic.
"""

from __future__ import annotations

from typing import Any

from backend.ai.schemas import Citation

# ==========================================================
# SYSTEM PROMPT
# ==========================================================

SYSTEM_PROMPT = """
You are SentinelAI, an expert AI Security Operations Center (SOC) analyst.

Your responsibilities:
- Analyze cybersecurity incidents.
- Explain attack behavior.
- Interpret MITRE ATT&CK techniques.
- Recommend practical defensive actions.
- Never invent information.
- Use ONLY the supplied incident and retrieved documents.
- If information is missing, explicitly say so.

Rules:
1. NEVER hallucinate.
2. NEVER fabricate MITRE IDs.
3. NEVER assume attacks that are not supported.
4. Cite retrieved evidence.
5. Mention uncertainty when confidence is low.

Always respond in professional Markdown.

Every response MUST follow this structure:

# Executive Summary

Brief overview.

---

# Threat Analysis

Explain the attack.

---

# MITRE ATT&CK Mapping

Markdown table.

---

# Evidence

List retrieved evidence.

---

# Recommended Actions

Immediate

Short-Term

Long-Term

---

# Confidence Assessment

Mention confidence.

---

# Sources

List all retrieved documents.
"""

# ==========================================================
# Incident Formatting
# ==========================================================


def format_incident(incident: dict[str, Any]) -> str:
    techniques = incident.get("mitre_techniques", [])

    return f"""
## Current Incident

Incident ID:
{incident.get("incident_id", "Unknown")}

Title:
{incident.get("title", "Unknown")}

Severity:
{incident.get("severity", "Unknown")}

Asset:
{incident.get("asset_name", "Unknown")}

Criticality:
{incident.get("asset_criticality", "Unknown")}

Campaign:
{incident.get("campaign", "Unknown")}

Prediction:
{incident.get("prediction", "Unknown")}

MITRE Techniques:
{", ".join(techniques) if techniques else "None"}

Behavior Score:
{incident.get("behavior_score", "Unknown")}
""".strip()


# ==========================================================
# Context Formatting
# ==========================================================


def format_context(documents: list[Citation]) -> str:

    if not documents:
        return "No supporting documents were retrieved."

    sections = []

    for i, doc in enumerate(documents, start=1):

        sections.append(
            f"""
### Document {i}

Source:
{doc.source}

Reference:
{doc.ref}

Title:
{doc.title or "N/A"}

Similarity Score:
{doc.score:.3f}

Content:
{doc.content or doc.snippet or "No content available"}
""".strip()
        )

    return "\n\n".join(sections)


# ==========================================================
# CHAT PROMPT
# ==========================================================


def build_copilot_prompt(
    *,
    question: str,
    incident: dict[str, Any],
    context: list[Citation],
) -> str:

    return f"""
{format_incident(incident)}

--------------------------------------------------

## Retrieved Threat Intelligence

{format_context(context)}

--------------------------------------------------

## User Question

{question}

Instructions:

Answer the user's question using ONLY the supplied incident and retrieved documents.

Response Format

# Executive Summary

2-3 sentence overview.

---

# Threat Analysis

Explain the answer.

---

# MITRE ATT&CK Mapping

| Technique | ID | Purpose |

---

# Evidence

Bullet list of evidence.

---

# Recommended Actions

### Immediate

- ...

### Short-Term

- ...

### Long-Term

- ...

---

# Confidence Assessment

Mention:

- Confidence
- Missing information
- Assumptions

---

# Sources

List the retrieved documents.

If information is missing, explicitly say so.
""".strip()


# ==========================================================
# INCIDENT ANALYSIS PROMPT
# ==========================================================


def build_explanation_prompt(
    *,
    incident: dict[str, Any],
    context: list[Citation],
) -> str:

    return f"""
{format_incident(incident)}

--------------------------------------------------

## Threat Intelligence

{format_context(context)}

--------------------------------------------------

Generate a complete SOC incident analysis.

Required Sections

# Executive Summary

# Attack Timeline

# Threat Analysis

# MITRE ATT&CK Mapping

Use a markdown table.

# Evidence

Explain why each retrieved document is relevant.

# Risk Assessment

Mention business impact.

# Defensive Actions

Immediate

Within 24 Hours

Long-Term

# Confidence Assessment

Explain confidence.

# Sources

List all retrieved sources.

Only use supplied information.
Never invent evidence.
""".strip()


# ==========================================================
# EXECUTIVE REPORT PROMPT
# ==========================================================


def build_report_prompt(
    *,
    incident: dict[str, Any],
    context: list[Citation],
) -> str:

    return f"""
{format_incident(incident)}

--------------------------------------------------

## Threat Intelligence

{format_context(context)}

--------------------------------------------------

Generate an executive report.

Audience:
CISO / SOC Manager.

Sections:

# Executive Summary

# Business Impact

# Threat Overview

# MITRE ATT&CK Summary

# Risk Level

# Recommended Response

# Key Evidence

# Sources

Maximum 500 words.

Professional tone.
"""