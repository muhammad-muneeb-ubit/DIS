from pathlib import Path
from app.database import insert_document_record
from app.services.storage_service import upload_file, delete_file
import logging
from app.config import settings
logger = logging.getLogger(__name__)

def upload_document( file_obj, original_filename: str, content_type: str, file_size: int) -> dict:

    object_key = upload_file(
        file_obj=file_obj,
        original_filename=original_filename,
        content_type=content_type
    )
    file_url = (f"{settings.r2_public_base_url.rstrip('/')}/{object_key}")


    document_data = {
        "fileName": original_filename,
        "fileType": Path(original_filename).suffix.lstrip(".").lower(),
        "mimeType": content_type or "application/octet-stream",
        "fileSize": file_size,
        "fileUrl": file_url,
        "fileLink": object_key,
        # "storageProvider": "cloudflare_r2",
        "processingStatus": "uploaded"
    }


    try:
        document_id = insert_document_record(document_data)

    except Exception:
        logger.exception("MongoDB insertion failed.")

        # 4. Attempt R2 rollback
        try:
            deleted = delete_file(object_key)

            if not deleted:
                logger.error(
                    "R2 cleanup failed for object: %s",
                    object_key
                )

        except Exception:
            logger.exception(
                "Unexpected error during R2 cleanup: %s",
                object_key
            )

        raise

    return {
        "documentId": document_id,
        "fileName": original_filename,
        "fileLink": object_key,
        "processingStatus": "uploaded"
    }

