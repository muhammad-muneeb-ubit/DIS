from pymongo import MongoClient
from pymongo.database import Database

from app.config import settings


client = MongoClient(
    settings.mongodb_uri,
    serverSelectionTimeoutMS=5000
)

db: Database = client[settings.database_name]


def test_mongodb_connection():
    try:
        client.admin.command("ping")
        print("MongoDB Atlas connection successful!")
        print(f"Database: {settings.database_name}")
        return True

    except Exception as error:
        print(f"MongoDB connection failed: {error}")
        return False


def close_mongodb_connection():
    client.close()