from app.database import test_mongodb_connection
from app.services.storage_service import test_r2_connection


if __name__ == "__main__":
    print("\n--- MongoDB Test ---")
    mongodb_status = test_mongodb_connection()

    print("\n--- Cloudflare R2 Test ---")
    r2_status = test_r2_connection()

    print("\n--- Connection Summary ---")
    print(f"MongoDB: {'Connected' if mongodb_status else 'Failed'}")
    print(f"R2: {'Connected' if r2_status else 'Failed'}")