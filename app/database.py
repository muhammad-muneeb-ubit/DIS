from pymongo import MongoClient
from pymongo.database import Database
from datetime import datetime, timezone
from app.config import settings
from bson import ObjectId
from datetime import datetime, timezone

client = MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000)

db: Database = client[settings.database_name]
documents_collection = db["documents"]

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


def insert_document_record(document_data: dict) -> str:
    """
    Insert document metadata into MongoDB.

    Returns:
        The inserted MongoDB document ID as a string.
    """

    document_data["uploadedAt"] = datetime.now(timezone.utc)

    result = documents_collection.insert_one(document_data)

    return str(result.inserted_id)

def update_document_status(document_id: str , status: str, error_message: str = None) -> bool:

    allowed_statuses = {
        "uploaded",
        "processing",
        "completed",
        "failed"
    }

    if status not in allowed_statuses:
        raise ValueError("Invalid processing status.")

    update_data = {
        "processingStatus": status
    }

    if status in ["completed", "failed"]:
        update_data["processedAt"] = datetime.now(timezone.utc)

    if status == "failed":
        update_data["errorMessage"] = error_message
    else:
        update_data["errorMessage"] = None

    result = documents_collection.update_one(
        {"_id": ObjectId(document_id)},
        {"$set": update_data}
    )

    return result.matched_count > 0


def update_document_classification(
    document_id: str,
    classification: dict
) -> bool:

    result = documents_collection.update_one(
        {"_id": ObjectId(document_id)},
        {
            "$set": {
                "documentCategory": classification["documentCategory"],
                "classificationConfidence": classification["confidence"],
                "classificationReason": classification["reason"],
                "aiOutput": classification["aiOutput"]
            }
        }
    )

    return result.matched_count > 0
