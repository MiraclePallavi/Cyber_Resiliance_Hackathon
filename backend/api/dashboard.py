from datetime import datetime

from fastapi import APIRouter

from backend.database.repositories.incident_repository import (
    get_counts,
    get_all,
)

from backend.database.repositories.asset_repository import (
    get_compromised_count,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["dashboard"],
)


def parse_datetime(value):
    """
    Safely convert MongoDB/string timestamps into datetime.
    Returns None if the value cannot be parsed.
    """

    if not value:
        return None

    try:
        # Already a datetime object
        if isinstance(value, datetime):
            return value

        value = str(value)

        # Handle UTC Z suffix
        if value.endswith("Z"):
            value = value[:-1] + "+00:00"

        return datetime.fromisoformat(value)

    except (ValueError, TypeError):
        return None


@router.get("/")
def overview():

    # ==================================================
    # INCIDENT COUNTS
    # ==================================================

    counts = get_counts()

    total = counts.get("total", 0)
    critical = counts.get("critical", 0)
    high = counts.get("high", 0)
    medium = counts.get("medium", 0)

    # ==================================================
    # GET INCIDENTS
    # ==================================================

    incidents = get_all()

    # Make sure we always have a list
    if incidents is None:
        incidents = []

    # ==================================================
    # MITRE ATT&CK TECHNIQUES
    # ==================================================

    techniques = set()

    for incident in incidents:

        incident_techniques = incident.get(
            "mitre_techniques",
            []
        )

        if not isinstance(incident_techniques, list):
            continue

        for technique in incident_techniques:
            techniques.add(str(technique))

    mitre_techniques_observed = len(techniques)

    # ==================================================
    # THREAT LEVEL
    # ==================================================

    if critical > 0:
        threat_level = "CRITICAL"

    elif high > 0:
        threat_level = "HIGH"

    elif medium > 0:
        threat_level = "MEDIUM"

    else:
        threat_level = "LOW"


    system_health = 100

    system_health -= critical * 15
    system_health -= high * 8
    system_health -= medium * 3

    system_health = max(
        0,
        min(100, system_health)
    )


    response_times = []

    for incident in incidents:

        created_at = parse_datetime(
            incident.get("created_at")
        )

        updated_at = parse_datetime(
            incident.get("updated_at")
        )

        print(
            "RESPONSE TIME:",
            incident.get("incident_id"),
            "created:",
            created_at,
            "updated:",
            updated_at,
        )

        if not created_at or not updated_at:
            continue

        # If one timestamp is timezone-aware and the
        # other is naive, make both naive for comparison.
        if (
            created_at.tzinfo is not None
            and updated_at.tzinfo is None
        ):
            created_at = created_at.replace(
                tzinfo=None
            )

        elif (
            created_at.tzinfo is None
            and updated_at.tzinfo is not None
        ):
            updated_at = updated_at.replace(
                tzinfo=None
            )

        seconds = (
            updated_at - created_at
        ).total_seconds()

        if seconds >= 0:
            response_times.append(seconds)

    # FORMAT AVERAGE RESPONSE TIME

    if response_times:

        average_seconds = (
            sum(response_times)
            / len(response_times)
        )

        if average_seconds < 60:

            avg_response_time = (
                f"{round(average_seconds)} sec"
            )

        elif average_seconds < 3600:

            avg_response_time = (
                f"{round(average_seconds / 60, 1)} min"
            )

        else:

            avg_response_time = (
                f"{round(average_seconds / 3600, 1)} hr"
            )

    else:

        avg_response_time = "N/A"

   
    # ==================================================
    # RESPONSE
    # ==================================================

    return {

        "active_incidents": total,

        "critical_count": critical,

        "high_count": high,

        "medium_count": medium,

        "critical_assets_compromised":
            get_compromised_count(),

        # We don't have a real detected_at timestamp
        # in the current schema.
        "avg_detection_time": "N/A",

        "avg_response_time":
            avg_response_time,

        "threat_level":
            threat_level,

        "system_health":
            system_health,

        "mitre_techniques_observed":
            mitre_techniques_observed,
    }