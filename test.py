from app.services.pipeline_service import process_document


document_id = "6b12b377a61387b4c6f12785"

object_key = "documents/2026/12/ef1016fc-7e3e-4320-8cf2-84ecdc427568.txt"


try:
    result = process_document(
        document_id=document_id,
        object_key=object_key
    )

    print("Pipeline executed successfully!")
    print(result)

except Exception as error:
    print("Pipeline failed:", error)