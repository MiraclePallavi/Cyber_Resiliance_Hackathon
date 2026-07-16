"""LLM generation stub — Person A will implement full Groq LLM integration."""

def answer_copilot(question: str, incident: dict, context: list) -> str:
    title      = incident.get('title', 'this incident')
    techniques = ', '.join(incident.get('mitre_techniques', []))
    campaign   = incident.get('campaign', 'Unknown threat actor')
    return (
        f"Analyzing {title}: "
        f"The observed techniques ({techniques}) are consistent with {campaign} TTPs. "
        f"Based on retrieved threat intelligence, immediate containment is recommended. "
        f"Full AI explanation will be available once the Groq LLM pipeline is connected."
    )

def explain_incident(incident: dict, context: list) -> str:
    return (
        f"Behavioral analysis detected anomalous activity on "
        f"{incident.get('asset_name', 'the affected asset')} "
        f"({incident.get('asset_criticality', 'unknown')} criticality). "
        f"Observed techniques: {', '.join(incident.get('mitre_techniques', []))}. "
        f"Campaign similarity: {incident.get('campaign', 'Unknown')}. "
        f"Immediate investigation recommended."
    )