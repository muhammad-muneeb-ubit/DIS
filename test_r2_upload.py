from app.services.storage_service import r2_client, settings

test_file = "test_document.txt"
object_key = "uploads/test_document.txt"

# 1. Create a local test file
with open(test_file, "w", encoding="utf-8") as file:
    file.write("Document Intelligence System - R2 upload test.")

try:
    # 2. Upload to R2
    r2_client.upload_file( test_file, settings.r2_bucket_name, object_key)
    print("File uploaded successfully!")

    # 3. Verify object exists
    response = r2_client.head_object( Bucket=settings.r2_bucket_name,Key=object_key)
    print("Object verified!")
    print("File size:", response["ContentLength"], "bytes")

    # 4. Download and verify
    download_path = "downloaded_test_document.txt"

    r2_client.download_file( settings.r2_bucket_name, object_key, download_path)

    with open(download_path, "r", encoding="utf-8") as file:
        content = file.read()

    print("Downloaded content:", content)

    # 5. Delete test object
    r2_client.delete_object(Bucket=settings.r2_bucket_name, Key=object_key)
    print("Test object deleted successfully!")

except Exception as error:
    print("R2 test failed:", error)