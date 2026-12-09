import logging
import datetime;
from bson import ObjectId
from app.database import ( update_document_status, update_document_classification, documents_collection)
from app.services.extraction_service import (extract_document_from_storage)
from app.services.classification_service import classify_document
from app.services.storage_service import download_file_bytes

logger = logging.getLogger(__name__)

def process_document(document_id: str, object_key: str) -> dict:

    try:
        # 1. Mark document as processing
        updated = update_document_status(
            document_id=document_id,
            status="processing"
        )

        if not updated:
            raise ValueError("Document not found.")
        # Get document metadata from MongoDB
        document = documents_collection.find_one(
            {"_id": ObjectId(document_id)}
        )

        if not document:
            raise ValueError("Document not found in MongoDB.")

        file_type = document.get("fileType", "").lower()
        mime_type = document.get("mimeType")
        
        if file_type in {"jpg", "jpeg", "png"}:
            # Download image bytes from R2
            image_bytes = download_file_bytes(object_key)
            # Pass image bytes and MIME type to Gemini
            classification = classify_document(
                image_bytes=image_bytes,
                mime_type=mime_type
            )
        else:
            # 2. Extract text from R2 document
            extracted_text = extract_document_from_storage(object_key)

            if not extracted_text.strip():
                raise ValueError("No readable text found in document.")
            
            print("llm call started")
            startTime = datetime.datetime.now().timestamp()
            # 3. Classify using Gemini
            classification = classify_document(extracted_text)
            endTime = datetime.datetime.now().timestamp()
            print("llm call ended in seconds: ", endTime - startTime)
    

        # 4. Save classification in MongoDB
        saved = update_document_classification(
            document_id=document_id,
            classification=classification
        )

        if not saved:
            raise ValueError("Could not save classification.")

        # 5. Mark processing as completed
        update_document_status(
            document_id=document_id,
            status="completed"
        )

        return {
            "success": True,
            "documentId": document_id,
            "classification": classification,
            "processingStatus": "completed"
        }

    except Exception as error:

        logger.exception("Document processing failed.")

        try:
            update_document_status(
                document_id=document_id,
                status="failed",
                error_message=str(error)
            )
        except Exception:
            logger.exception("Could not update document failure status.")

        raise