from pymongo import MongoClient
from backend.core.config import settings

client = MongoClient(settings.MONGODB_URI)
db = client[settings.DATABASE_NAME]

def ping():
    client.admin.command("ping")
    return True

