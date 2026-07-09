from backend.database.collections import users_col, fix_id
from backend.core.security import hash_password, verify_password
from datetime import datetime

def find_by_email(email: str):   return users_col.find_one({"email": email})

def create_user(email, username, password, role="analyst"):
    if find_by_email(email): return None
    doc = {"email": email, "username": username,
           "hashed_password": hash_password(password),
           "role": role, "created_at": datetime.utcnow().isoformat()}
    users_col.insert_one(doc)
    return fix_id(doc)

def authenticate(email, password):
    u = find_by_email(email)
    if not u or not verify_password(password, u["hashed_password"]): return None
    return u