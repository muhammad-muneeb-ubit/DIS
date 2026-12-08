
from bson import ObjectId
from pprint import pprint

from app.database import (
    documents_collection,
    update_document_classification
)

test_cases = [
    {
        "documentCategory": "invoice",
        "confidence": 0.99,
        "reason": "Invoice document.",
        "aiOutput": {
            "summary": "Invoice issued to ABC Company.",
            "outputType": "structured",
            "structuredData": {
                "invoiceNumber": "INV-101",
                "customer": "ABC Company",
                "totalAmount": 15000,
                "currency": "PKR"
            },
            "markdownContent": None
        }
    },
    {
        "documentCategory": "other",
        "confidence": 0.98,
        "reason": "Technical roadmap.",
        "aiOutput": {
            "summary": "A machine learning learning roadmap.",
            "outputType": "markdown",
            "structuredData": None,
            "markdownContent": "# Machine Learning Roadmap\n\n## Topics\n- Python\n- Machine Learning"
        }
    }
]

for classification in test_cases:

    document_id = documents_collection.insert_one({
        "fileName": "test_ai_output.pdf",
        "processingStatus": "processing"
    }).inserted_id

    try:
        saved = update_document_classification(
            str(document_id),
            classification
        )

        print("\nSave successful:", saved)

        saved_document = documents_collection.find_one(
            {"_id": document_id}
        )

        print("Saved MongoDB AI output:")
        pprint(saved_document.get("aiOutput"))

        assert saved
        assert saved_document["aiOutput"] == classification["aiOutput"]

        print("Verification passed!")

    finally:
        documents_collection.delete_one({"_id": document_id})

print("\nBoth MongoDB tests completed.")
