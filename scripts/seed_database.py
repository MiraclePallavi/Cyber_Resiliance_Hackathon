import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from backend.database.collections import assets_col, incidents_col, vulnerabilities_col, users_col, behavior_profiles_col, audit_logs_col, reports_col, notifications_col
from backend.core.security import hash_password
from datetime import datetime, timedelta

now = datetime.utcnow()

def seed():
    print("Seeding SentinelAI database...")
    for col in [assets_col, incidents_col, vulnerabilities_col]:
        col.drop()
    users_col.delete_many({"email": "analyst@sentinel.ai"})

    users_col.insert_one({"email": "analyst@sentinel.ai", "username": "analyst",
        "hashed_password": hash_password("password123"), "role": "admin",
        "created_at": now.isoformat()})
    print("  User: analyst@sentinel.ai / password123")

    assets_col.insert_many([
        {"asset_id":"AST-001","name":"CBSE Main Server","ip_address":"10.0.1.10","asset_type":"server","criticality":"critical","department":"Education","os":"Windows Server 2019","status":"compromised","cve_count":4},
        {"asset_id":"AST-002","name":"AIIMS Delhi DB Server","ip_address":"10.0.1.20","asset_type":"server","criticality":"critical","department":"Healthcare","os":"Ubuntu 20.04","status":"at_risk","cve_count":2},
        {"asset_id":"AST-003","name":"Power Grid OT Controller","ip_address":"192.168.10.5","asset_type":"ot_device","criticality":"critical","department":"Energy","os":"Windows 7 (Legacy)","status":"at_risk","cve_count":6},
        {"asset_id":"AST-004","name":"CERT-In Gateway","ip_address":"10.0.2.1","asset_type":"network_device","criticality":"high","department":"Government","os":"Cisco IOS","status":"normal","cve_count":1},
        {"asset_id":"AST-005","name":"Railway Booking Server","ip_address":"10.0.3.10","asset_type":"server","criticality":"high","department":"Transport","os":"RHEL 8","status":"normal","cve_count":0},
        {"asset_id":"AST-006","name":"SOC Analyst Workstation","ip_address":"10.0.4.50","asset_type":"workstation","criticality":"medium","department":"SOC","os":"Windows 11","status":"normal","cve_count":0},
    ])
    print("  6 assets seeded")

    incidents_col.insert_many([
        {
            "incident_id":"INC-101","title":"APT29 Credential Theft Campaign — CBSE Infrastructure",
            "severity":"critical","status":"investigating",
            "asset_id":"AST-001","asset_name":"CBSE Main Server","asset_ip":"10.0.1.10",
            "asset_department":"Education","asset_criticality":"critical",
            "confidence":0.92,"behavior_score":0.94,
            "mitre_techniques":["T1059","T1003","T1078","T1021"],
            "campaign":"APT29","campaign_confidence":0.84,
            "prediction":"Lateral Movement to Domain Controller","prediction_confidence":0.88,
            "ai_explanation":"Behavioral analysis detected anomalous PowerShell execution followed by LSASS credential dumping (T1003) on a Critical Education sector server. Technique sequence T1059→T1003→T1078 matches APT29 (Cozy Bear) patterns documented in CERT-In Advisory CA-2024-01. Immediate containment required.",
            "created_at":(now-timedelta(hours=2)).isoformat(),"updated_at":now.isoformat(),
            "recommendations":[
                {"id":1,"action":"Disable Compromised Domain Account","priority":"critical","reason":"Active credential theft via LSASS dump (T1003)","evidence":["MITRE T1003","CERT-IN CA-2024-01","Sigma: Mimikatz"],"status":"pending"},
                {"id":2,"action":"Block Outbound C2 Communication","priority":"critical","reason":"APT29 C2 domains in DNS logs","evidence":["MITRE T1071","IOC: *.cozybeardomain.ru"],"status":"pending"},
                {"id":3,"action":"Isolate Host from Network","priority":"high","reason":"Prevent lateral movement","evidence":["MITRE T1021","Prediction: 88% confidence"],"status":"pending"},
            ],
            "audit_trail":[
                {"step":1,"action":"Anomaly Detected","agent":"behavior_agent","confidence":0.94,"output":{"anomaly_score":0.94,"events_analyzed":847},"timestamp":(now-timedelta(hours=2,minutes=15)).isoformat()},
                {"step":2,"action":"MITRE Techniques Mapped","agent":"mitre_agent","confidence":0.91,"output":{"techniques":["T1059","T1003"],"tactic":"Credential Access"},"timestamp":(now-timedelta(hours=2,minutes=10)).isoformat()},
                {"step":3,"action":"Threat Intelligence Retrieved","agent":"rag_agent","confidence":0.84,"output":{"campaign":"APT29","sources":3},"timestamp":(now-timedelta(hours=2,minutes=5)).isoformat()},
                {"step":4,"action":"Next Step Predicted","agent":"prediction_agent","confidence":0.88,"output":{"next_step":"Lateral Movement","eta_min":15},"timestamp":(now-timedelta(hours=2)).isoformat()},
                {"step":5,"action":"Recommendations Generated","agent":"recommendation_agent","confidence":0.90,"output":{"count":3},"timestamp":(now-timedelta(hours=1,minutes=58)).isoformat()},
            ],
        },
        {
            "incident_id":"INC-102","title":"Ransomware Pre-Stage Activity — AIIMS DB Server",
            "severity":"critical","status":"open",
            "asset_id":"AST-002","asset_name":"AIIMS Delhi DB Server","asset_ip":"10.0.1.20",
            "asset_department":"Healthcare","asset_criticality":"critical",
            "confidence":0.87,"behavior_score":0.89,
            "mitre_techniques":["T1486","T1083","T1057"],
            "campaign":"BlackCat/ALPHV","campaign_confidence":0.71,
            "prediction":"Data Encryption (Ransomware Deployment)","prediction_confidence":0.82,
            "ai_explanation":"File enumeration (T1083) and process discovery (T1057) before any encryption — BlackCat pre-staging. Healthcare DB with patient records. If T1486 executes, recovery takes weeks. Immediate isolation required.",
            "created_at":(now-timedelta(minutes=45)).isoformat(),"updated_at":now.isoformat(),
            "recommendations":[{"id":1,"action":"Isolate AIIMS DB Server Immediately","priority":"critical","reason":"Ransomware imminent","evidence":["MITRE T1486","BlackCat IOC List"],"status":"pending"}],
            "audit_trail":[
                {"step":1,"action":"Anomaly Detected","agent":"behavior_agent","confidence":0.89,"output":{"anomaly_score":0.89},"timestamp":(now-timedelta(minutes=50)).isoformat()},
                {"step":2,"action":"MITRE Techniques Mapped","agent":"mitre_agent","confidence":0.85,"output":{"techniques":["T1083","T1057"]},"timestamp":(now-timedelta(minutes=46)).isoformat()},
            ],
        },
        {
            "incident_id":"INC-103","title":"OT Protocol Exploitation — Power Grid Controller",
            "severity":"high","status":"open",
            "asset_id":"AST-003","asset_name":"Power Grid OT Controller","asset_ip":"192.168.10.5",
            "asset_department":"Energy","asset_criticality":"critical",
            "confidence":0.78,"behavior_score":0.81,
            "mitre_techniques":["T0855","T0840"],
            "campaign":"Sandworm","campaign_confidence":0.62,
            "prediction":"Industrial Process Manipulation","prediction_confidence":0.74,
            "ai_explanation":"Anomalous Modbus/ICS traffic on legacy Windows 7 OT controller. Consistent with Sandworm pre-attack recon. Cannot be patched — network segmentation is only mitigation.",
            "created_at":(now-timedelta(hours=6)).isoformat(),"updated_at":now.isoformat(),
            "recommendations":[{"id":1,"action":"Segment OT Network","priority":"high","reason":"Windows 7 unpatchable","evidence":["MITRE T0855","ICS-CERT","NIST SP 800-82"],"status":"pending"}],
            "audit_trail":[{"step":1,"action":"Anomaly Detected","agent":"behavior_agent","confidence":0.81,"output":{"anomaly_score":0.81},"timestamp":(now-timedelta(hours=6,minutes=5)).isoformat()}],
        },
    ])
    print("  3 incidents seeded")
    behavior_profiles_col.delete_many({})

    behavior_profiles_col.insert_many([
        {
            "asset_id": "AST-001",
            "baseline_score": 0.94,
            "avg_cpu": 18,
            "avg_memory": 42,
            "avg_network": 125,
            "avg_login_hour": 9,
            "last_updated": now.isoformat()
        },
        {
            "asset_id": "AST-002",
            "baseline_score": 0.91,
            "avg_cpu": 27,
            "avg_memory": 58,
            "avg_network": 210,
            "avg_login_hour": 8,
            "last_updated": now.isoformat()
        },
        {
            "asset_id": "AST-003",
            "baseline_score": 0.89,
            "avg_cpu": 12,
            "avg_memory": 35,
            "avg_network": 90,
            "avg_login_hour": 7,
            "last_updated": now.isoformat()
        }
    ])
    audit_logs_col.delete_many({})

    audit_logs_col.insert_many([
        {
            "incident_id": "INC-101",
            "action": "Anomaly Detected",
            "agent": "behavior_agent",
            "timestamp": now.isoformat()
        },
        {
            "incident_id": "INC-101",
            "action": "MITRE Mapping Completed",
            "agent": "mitre_agent",
            "timestamp": now.isoformat()
        },
        {
            "incident_id": "INC-102",
            "action": "Prediction Generated",
            "agent": "prediction_agent",
            "timestamp": now.isoformat()
        }
    ])
    reports_col.delete_many({})

    reports_col.insert_many([
        {
            "report_id": "REP-001",
            "title": "Daily SOC Report",
            "generated_by": "SentinelAI",
            "generated_at": now.isoformat(),
            "status": "completed"
        },
        {
            "report_id": "REP-002",
            "title": "Critical Incident Summary",
            "generated_by": "SentinelAI",
            "generated_at": now.isoformat(),
            "status": "completed"
        }
    ])
    notifications_col.delete_many({})

    notifications_col.insert_many([
        {
            "title": "Critical Incident Detected",
            "severity": "critical",
            "read": False,
            "created_at": now.isoformat()
        },
        {
            "title": "New Vulnerability Identified",
            "severity": "high",
            "read": False,
            "created_at": now.isoformat()
        },
        {
            "title": "Daily Report Generated",
            "severity": "info",
            "read": True,
            "created_at": now.isoformat()
        }
    ])


    vulnerabilities_col.insert_many([
        {"cve_id":"CVE-2024-21412","asset_id":"AST-001","asset_name":"CBSE Main Server","cvss_score":9.8,"severity":"critical","description":"Windows SmartScreen bypass — RCE","patch_status":"unpatched","risk_score":9.8},
        {"cve_id":"CVE-2023-23397","asset_id":"AST-001","asset_name":"CBSE Main Server","cvss_score":9.8,"severity":"critical","description":"Microsoft Outlook priv esc — zero-click","patch_status":"unpatched","risk_score":9.8},
        {"cve_id":"CVE-2024-1709", "asset_id":"AST-003","asset_name":"Power Grid OT Controller","cvss_score":10.0,"severity":"critical","description":"ConnectWise auth bypass — Sandworm exploited","patch_status":"unpatched","risk_score":10.0},
    ])
    print("  3 vulnerabilities seeded")
    print("\nSeed complete. Login: analyst@sentinel.ai / password123")

if __name__ == "__main__":
    seed()