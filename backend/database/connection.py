import certifi
from pymongo import MongoClient
from backend.core.config import settings

client = MongoClient(
    settings.MONGODB_URI,
    tls=True,
    tlsCAFile=certifi.where(),
    #tlsAllowInvalidCertificates=True,
    serverSelectionTimeoutMS=30000,
)

db = client[settings.DATABASE_NAME]


def ping():
    client.admin.command("ping")
    return True


if __name__ == "__main__":
    try:
        ping()
        print("✅ Successfully connected to MongoDB!")
        print(f"Database: {settings.DATABASE_NAME}")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")