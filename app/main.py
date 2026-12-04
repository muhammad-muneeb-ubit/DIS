
import logging
from fastapi import FastAPI, File, HTTPException, UploadFile, BackgroundTasks
from app.config import settings
from app.services.document_service import upload_document as process_document_upload
from app.services.validation_service import (validate_file, validate_file_content, validate_mime_type)
from pathlib import Path
from app.services.pipeline_service import process_document

logger = logging.getLogger(__name__)

app = FastAPI(title=settings.app_name, debug=settings.debug)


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
