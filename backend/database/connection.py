# from pymongo import MongoClient
# from backend.core.config import settings

# client = MongoClient(settings.MONGODB_URI)
# db = client[settings.DATABASE_NAME]

# def ping():
#     client.admin.command("ping")
#     return True

import certifi
from pymongo import MongoClient
from backend.core.config import settings

client = MongoClient(
    settings.MONGODB_URI,
    tls=True,
    tlsCAFile=certifi.where(),
    tlsAllowInvalidCertificates=True,
    serverSelectionTimeoutMS=30000,
)
db = client[settings.DATABASE_NAME]

def ping():
    client.admin.command("ping")
    return True