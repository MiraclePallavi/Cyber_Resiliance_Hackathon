from backend.database.connection import db

from backend.database.connection import db

# Core
users_col = db["users"]
assets_col = db["assets"]
events_col = db["events"]
incidents_col = db["incidents"]

# Security
vulnerabilities_col = db["vulnerabilities"]
audit_logs_col = db["audit_logs"]

# AI
behavior_profiles_col = db["behavior_profiles"]
recommendations_col = db["recommendations"]
threat_intel_col = db["threat_intelligence"]
knowledge_chunks_col = db["knowledge_chunks"]

# Reports
reports_col = db["reports"]

# Optional
notifications_col = db["notifications"]

def fix_id(doc: dict) -> dict:
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

def fix_ids(docs: list) -> list:
    return [fix_id(d) for d in docs]