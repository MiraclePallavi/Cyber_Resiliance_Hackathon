from backend.database.collections import incidents_col, fix_id, fix_ids
from datetime import datetime

def get_all():
    return fix_ids(list(incidents_col.find().sort("created_at", -1)))

def get_by_id(iid: str):
    doc = incidents_col.find_one({"incident_id": iid})
    return fix_id(doc) if doc else None

def update_status(iid: str, status: str):
    return incidents_col.update_one(
        {"incident_id": iid},
        {"$set": {"status": status, "updated_at": datetime.utcnow().isoformat()}}
    )

def approve_recommendation(iid: str, rid: str):
    return incidents_col.update_one(
        {"incident_id": iid, "recommendations.id": rid},
        {"$set": {"recommendations.$.status": "approved"}}
    )

def reject_recommendation(iid: str, rid: str):
    return incidents_col.update_one(
        {"incident_id": iid, "recommendations.id": rid},
        {"$set": {"recommendations.$.status": "rejected"}}
    )

def get_counts():
    return {
        "total":    incidents_col.count_documents({}),
        "critical": incidents_col.count_documents({"severity": {"$in": ["critical", "Critical"]}, "status": {"$ne": "resolved"}}),
        "high":     incidents_col.count_documents({"severity": {"$in": ["high", "High"]},         "status": {"$ne": "resolved"}}),
        "medium":   incidents_col.count_documents({"severity": {"$in": ["medium", "Medium"]},     "status": {"$ne": "resolved"}}),
    }

def upsert_incident(doc: dict):
    doc.pop("_id", None)
    incidents_col.update_one(
        {"incident_id": doc["incident_id"]},
        {"$set": doc},
        upsert=True
    )