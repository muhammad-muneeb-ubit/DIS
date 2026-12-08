from app.database import documents_collection

# result = documents_collection.insert_one({
#     "fileName": "processing_test.pdf",
#     "fileType": "pdf",
#     "fileSize": 1024,
#     "processingStatus": "processing"
# })
try:
    result = documents_collection.delete_one({
    "_id": "6b16b384fd9d159ee5887e36"
})
    print("Test document ID:", str(result.inserted_id))
    
except Exception as e:
    print("Error inserting test document:", str(e))