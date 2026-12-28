
import logging
from fastapi import FastAPI, File, HTTPException, UploadFile, BackgroundTasks
from app.config import settings
from app.services.document_service import upload_document as process_document_upload
from app.services.validation_service import (validate_file, validate_file_content, validate_mime_type)
from pathlib import Path
from app.services.pipeline_service import process_document
from app.services.similarity_service import ( build_document_text_for_embedding, generate_embedding, compute_bytes_hash)
from app.services.storage_service import download_file_bytes
from bson import ObjectId
from bson.errors import InvalidId
from app.database import documents_collection
from fastapi.middleware.cors import CORSMiddleware
from typing import Annotated

logger = logging.getLogger(__name__)

app = FastAPI(title=settings.app_name, debug=settings.debug)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/documents/backfill-vectors")
def backfill_vectors():
    """
    Utility endpoint to backfill embeddings & fileHash for older documents
    stored in MongoDB so they can be matched via cosine similarity.
    """
    docs = list(documents_collection.find({"processingStatus": "completed"}))
    updated_count = 0

    for doc in docs:
        doc_id = doc["_id"]
        needs_update = False
        update_fields = {}

        # 1. Backfill fileHash if missing
        if not doc.get("fileHash") and doc.get("fileLink"):
            try:
                raw_bytes = download_file_bytes(doc["fileLink"])
                if raw_bytes:
                    update_fields["fileHash"] = compute_bytes_hash(raw_bytes)
                    needs_update = True
            except Exception as e:
                logger.warning(f"Could not download file for hash backfill {doc_id}: {e}")

        # 2. Backfill vector embedding if missing
        if not doc.get("embedding"):
            ai_output = doc.get("aiOutput") or {}
            text = build_document_text_for_embedding(ai_output)
            if text:
                emb = generate_embedding(text)
                if emb:
                    update_fields["embedding"] = emb
                    needs_update = True

        if needs_update:
            documents_collection.update_one({"_id": doc_id}, {"$set": update_fields})
            updated_count += 1

    return {
        "success": True,
        "message": f"Backfilled vectors and hashes for {updated_count} documents.",
        "totalInspected": len(docs),
        "totalUpdated": updated_count
    }


@app.get("/")
def root():
    return {
        "message": "Document Intelligence System API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }

@app.post("/documents/upload", status_code=201)
def upload_document(background_tasks: BackgroundTasks,file: UploadFile = File(...)):
    """
    Receive a document and upload it to R2,
    then save its metadata in MongoDB.
    """

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No filename provided."
        )

    # Determine the actual uploaded file size
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    extension = Path(file.filename).suffix.lower()

    validate_file(file.filename, file_size)
    validate_mime_type(file.content_type, extension)
    validate_file_content(file.file, extension)
    
    if file_size == 0:
        raise HTTPException(
            status_code=400,
            detail="Empty files are not allowed."
        )

    try:
        result = process_document_upload(
            file_obj=file.file,
            original_filename=file.filename,
            content_type=file.content_type or "application/octet-stream",
            file_size=file_size
        )
        # Start document processing in the background
        background_tasks.add_task(
            process_document,
            result["documentId"],
            result["fileLink"]
        )

        return {
            "success": True,
            "message": "Document uploaded successfully.",
            "data": result
        }

    except Exception as error:
        logger.exception("Document upload failed")

        raise HTTPException(
            status_code=500,
            detail="Document upload failed."
        ) from error


@app.get("/documents/{document_id}")
def get_document(document_id: str):
    """
    Retrieve document details, processing status,
    and Gemini AI-generated results.
    """

    try:
        object_id = ObjectId(document_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid document ID.")

    document = documents_collection.find_one({"_id": object_id})

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    return {
        "success": True,
        "data": {
            "documentId": str(document["_id"]),
            "fileName": document.get("fileName"),
            "fileType": document.get("fileType"),
            "fileSize": document.get("fileSize"),
            "documentCategory": document.get("documentCategory"),
            "classificationConfidence": document.get("classificationConfidence"),
            "classificationReason": document.get("classificationReason"),
            "processingStatus": document.get("processingStatus"),
            "errorMessage": (
                "Document processing failed. Please try again."
                if document.get("processingStatus") == "failed"
                else None
            ),
            "aiOutput": document.get("aiOutput"),
            "similarityAnalysis": document.get("similarityAnalysis"),
            "uploadedAt": document.get("uploadedAt"),
            "processedAt": document.get("processedAt")
        }
    }

@app.get("/documents")
def list_documents( page: int = 1, limit: int = 20, status: str = None, category: str = None, search: str = None):
    query = {}
    if status:
        query["processingStatus"] = status
    if category:
        query["documentCategory"] = category
    if search:
        query["fileName"] = {"$regex": search, "$options": "i"}

    total = documents_collection.count_documents(query)
    cursor = (
        documents_collection.find(query)
        .sort("uploadedAt", -1)
        .skip((page - 1) * limit)
        .limit(limit)
    )

    documents = []
    for doc in cursor:
        documents.append({
            "documentId": str(doc["_id"]),
            "fileName": doc.get("fileName"),
            "fileType": doc.get("fileType"),
            "fileUrl": doc.get("fileUrl"),
            "fileSize": doc.get("fileSize"),
            "documentCategory": doc.get("documentCategory"),
            "classificationConfidence": doc.get("classificationConfidence"),
            "processingStatus": doc.get("processingStatus"),
            "similarityStatus": (doc.get("similarityAnalysis") or {}).get("status"),
            "highestSimilarityScore": (
                ((doc.get("similarityAnalysis") or {}).get("similarDocuments") or [{}])[0].get("similarityScore")
                if (doc.get("similarityAnalysis") or {}).get("similarDocuments")
                else None
            ),
            "uploadedAt": doc.get("uploadedAt"),
            "processedAt": doc.get("processedAt")
        })

    return {
        "success": True,
        "total": total,
        "page": page,
        "limit": limit,
        "data": documents
    }
    

@app.post("/documents/upload-multiple", status_code=201)
def upload_multiple_documents(
    background_tasks: BackgroundTasks,
    files: Annotated[list[UploadFile], File(description="Select multiple documents")]
):
    """
    Receive multiple documents, validate each one,
    upload them to R2, save metadata in MongoDB,
    and schedule independent background processing.
    """

    if not files:
        raise HTTPException(
            status_code=400,
            detail="No files provided."
        )

    results = []
    failed_files = []

    for file in files:
        if not file.filename:
            failed_files.append({
                "fileName": None,
                "error": "No filename provided."
            })
            continue

        try:
            # Determine actual file size
            file.file.seek(0, 2)
            file_size = file.file.tell()
            file.file.seek(0)

            extension = Path(file.filename).suffix.lower()

            if file_size == 0:
                raise ValueError("Empty files are not allowed.")

            # Validate file
            validate_file(file.filename, file_size)
            validate_mime_type(file.content_type, extension)
            validate_file_content(file.file, extension)

            # Upload to R2 and save metadata in MongoDB
            result = process_document_upload(
                file_obj=file.file,
                original_filename=file.filename,
                content_type=file.content_type or "application/octet-stream",
                file_size=file_size
            )

            # Schedule independent background processing
            background_tasks.add_task(
                process_document,
                result["documentId"],
                result["fileLink"]
            )

            results.append(result)

        except Exception as error:
            logger.exception(
                "Failed to upload file: %s",
                file.filename
            )

            failed_files.append({
                "fileName": file.filename,
                "error": str(error)
            })

        finally:
            file.file.close()

    if not results:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "No files were uploaded successfully.",
                "failedFiles": failed_files
            }
        )

    return {
        "success": True,
        "message": "Multiple file upload completed.",
        "totalFiles": len(files),
        "successfulUploads": len(results),
        "failedUploads": len(failed_files),
        "data": results,
        "failedFiles": failed_files
    }
