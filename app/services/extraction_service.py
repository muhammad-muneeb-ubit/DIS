import csv
from pathlib import Path
import fitz
from docx import Document
from openpyxl import load_workbook
import tempfile
from app.services.storage_service import download_file

def extract_document(file_path: str) -> str:
    path = Path(file_path)
    extension = path.suffix.lower()

    extracted_text = []

    # PDF
    if extension == ".pdf":
        with fitz.open(path) as pdf:
            for page_number, page in enumerate(pdf, start=1):
                text = page.get_text()
                extracted_text.append(
                    f"Page {page_number}:\n{text}"
                )

    # DOCX
    elif extension == ".docx":
        document = Document(path)

        for paragraph in document.paragraphs:
            if paragraph.text.strip():
                extracted_text.append(paragraph.text)

        for table in document.tables:
            for row in table.rows:
                extracted_text.append(
                    " | ".join(cell.text for cell in row.cells)
                )

    # XLSX
    elif extension == ".xlsx":
        workbook = load_workbook(
            path,
            read_only=True,
            data_only=True
        )

        for sheet in workbook.worksheets:
            extracted_text.append(f"Sheet: {sheet.title}")

            for row in sheet.iter_rows(values_only=True):
                values = [
                    str(value) if value is not None else ""
                    for value in row
                ]

                if any(values):
                    extracted_text.append(" | ".join(values))

        workbook.close()

    # CSV
    elif extension == ".csv":
        with open(path, "r", encoding="utf-8-sig", newline="") as file:
            reader = csv.reader(file)

            for row in reader:
                extracted_text.append(" | ".join(row))

    # TXT
    elif extension == ".txt":
        extracted_text.append(
            path.read_text(encoding="utf-8-sig")
        )

    else:
        raise ValueError(
            f"Extraction not supported for {extension}"
        )

    return "\n".join(extracted_text).strip()

def extract_document_from_storage(object_key: str) -> str:
    extension = Path(object_key).suffix.lower()

    temp_path = None

    try:
        # Create a temporary local file
        with tempfile.NamedTemporaryFile(
            suffix=extension,
            delete=False
        ) as temp_file:
            temp_path = temp_file.name

        # Download original document from R2
        download_file(
            object_key=object_key,
            destination_path=temp_path
        )

        # Extract its content
        return extract_document(temp_path)

    finally:
        # Remove temporary file
        if temp_path and Path(temp_path).exists():
            Path(temp_path).unlink()