
from datetime import datetime, timezone

from app.database import db

def test_document_crud():
    collection = db["documents"]

    test_document = {
        "fileName": "test_invoice.pdf",
        "fileType": "pdf",
        "mimeType": "application/pdf",
        "fileSize": 102400,
        "fileLink": "test-uploads/test_invoice.pdf",
        "storageProvider": "cloudflare-r2",
        "documentCategory": "invoice",
        "structuredOutput": {
            "invoiceNumber": "INV-001",
            "totalAmount": 15000,
            "currency": "PKR"
        },
        "processingStatus": "completed",
        "uploadedAt": datetime.now(timezone.utc)
    }

    try:
        # 1. Insert
        result = collection.insert_one(test_document)
        print("Document inserted successfully!")
        print("MongoDB ID:", result.inserted_id)

        # 2. Retrieve
        saved_document = collection.find_one({
            "_id": result.inserted_id
        })

        print("\nRetrieved document:")
        print(saved_document)

        # 3. Verify
        if saved_document:
            print("\nDocument retrieval successful!")

        # 4. Delete test record
        collection.delete_one({"_id": result.inserted_id})
        print("\nTest document deleted successfully!")

    except Exception as error:
        print("MongoDB test failed:", error)


if __name__ == "__main__":
    test_document_crud()
