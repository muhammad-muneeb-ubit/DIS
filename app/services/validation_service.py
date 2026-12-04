from pathlib import Path
from fastapi import HTTPException
import zipfile
from PIL import Image

FILE_LIMITS = {
    ".pdf": 10 * 1024 * 1024,
    ".docx": 10 * 1024 * 1024,
    ".xlsx": 10 * 1024 * 1024,
    ".csv": 10 * 1024 * 1024,
    ".jpg": 10 * 1024 * 1024,
    ".jpeg": 10 * 1024 * 1024,
    ".png": 10 * 1024 * 1024,
    ".txt": 5 * 1024 * 1024,
}


def validate_file(filename: str, file_size: int):
    extension = Path(filename).suffix.lower()

    if extension not in FILE_LIMITS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format."
        )

    if file_size == 0:
        raise HTTPException(
            status_code=400,
            detail="Empty files are not allowed."
        )

    if file_size > FILE_LIMITS[extension]:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds the maximum allowed size for {extension}."
        )

def validate_file_content(file_obj, extension: str):
    try:
        file_obj.seek(0)

        if extension == ".pdf":
            if not file_obj.read(5).startswith(b"%PDF-"):
                raise ValueError("Invalid PDF content.")

        elif extension in [".jpg", ".jpeg", ".png"]:
            image = Image.open(file_obj)
            image.verify()

            expected_format = {
                ".jpg": "JPEG",
                ".jpeg": "JPEG",
                ".png": "PNG"
            }[extension]

            if image.format != expected_format:
                raise ValueError("Image format does not match extension.")

        elif extension in [".docx", ".xlsx"]:
            with zipfile.ZipFile(file_obj) as archive:
                files = archive.namelist()

                required_file = (
                    "word/document.xml"
                    if extension == ".docx"
                    else "xl/workbook.xml"
                )

                if required_file not in files:
                    raise ValueError("Invalid Office document.")

        elif extension in [".txt", ".csv"]:
            content = file_obj.read(8192)

            if b"\x00" in content:
                raise ValueError("Binary content is not allowed.")

            content.decode("utf-8-sig")

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail="File content does not match the supported format."
        ) from error

    finally:
        file_obj.seek(0)


MIME_TYPES = {
    ".pdf": ["application/pdf"],
    ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ],
    ".xlsx": [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ],
    ".csv": ["text/csv", "application/vnd.ms-excel"],
    ".jpg": ["image/jpeg"],
    ".jpeg": ["image/jpeg"],
    ".png": ["image/png"],
    ".txt": ["text/plain"],
}


def validate_mime_type(content_type: str, extension: str):
    allowed_types = MIME_TYPES.get(extension)

    if not content_type or content_type.lower() not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="MIME type does not match the supported file format."
        )

