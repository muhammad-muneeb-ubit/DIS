# import boto3
# from botocore.exceptions import ClientError

# from app.config import settings


# r2_client = boto3.client(
#     "s3",
#     endpoint_url=settings.r2_endpoint_url,
#     aws_access_key_id=settings.r2_access_key_id,
#     aws_secret_access_key=settings.r2_secret_access_key,
#     region_name="auto"
# )


# def test_r2_connection():
#     try:
#         response = r2_client.head_bucket(
#             Bucket=settings.r2_bucket_name
#         )

#         print("Cloudflare R2 connection successful!")
#         print(f"Bucket: {settings.r2_bucket_name}")

#         return True

#     except ClientError as error:
#         print(f"R2 connection failed: {error}")
#         return False

#     except Exception as error:
#         print(f"Unexpected R2 error: {error}")
#         return False


from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

import boto3
from botocore.exceptions import ClientError

from app.config import settings


r2_client = boto3.client(
    "s3",
    endpoint_url=settings.r2_endpoint_url,
    aws_access_key_id=settings.r2_access_key_id,
    aws_secret_access_key=settings.r2_secret_access_key,
    region_name="auto"
)


def test_r2_connection():
    try:
        r2_client.head_bucket(
            Bucket=settings.r2_bucket_name
        )

        print("Cloudflare R2 connection successful!")
        print(f"Bucket: {settings.r2_bucket_name}")

        return True

    except ClientError as error:
        print(f"R2 connection failed: {error}")
        return False

    except Exception as error:
        print(f"Unexpected R2 error: {error}")
        return False


def generate_object_key(original_filename: str) -> str:
    """
    Generate a unique object key for an uploaded document.
    """

    extension = Path(original_filename).suffix.lower()

    timestamp = datetime.now(timezone.utc)

    unique_filename = f"{uuid4()}{extension}"

    object_key = (
        f"documents/"
        f"{timestamp.year}/"
        f"{timestamp.month:02d}/"
        f"{unique_filename}"
    )

    return object_key


def upload_file(file_obj, original_filename: str, content_type: str) -> str:
    """
    Upload a file-like object to Cloudflare R2.

    Returns:
        The generated R2 object key.
    """

    object_key = generate_object_key(original_filename)

    file_obj.seek(0)

    r2_client.upload_fileobj(
        Fileobj=file_obj,
        Bucket=settings.r2_bucket_name,
        Key=object_key,
        ExtraArgs={
            "ContentType": content_type or "application/octet-stream"
        }
    )

    return object_key


def download_file(object_key: str, destination_path: str) -> str:
    """
    Download a document from Cloudflare R2.

    Returns:
        The local destination path.
    """

    r2_client.download_file(
        Bucket=settings.r2_bucket_name,
        Key=object_key,
        Filename=destination_path
    )

    return destination_path


def delete_file(object_key: str) -> bool:
    """
    Delete a document from Cloudflare R2.
    """

    try:
        r2_client.delete_object(
            Bucket=settings.r2_bucket_name,
            Key=object_key
        )

        return True

    except ClientError as error:
        print(f"R2 deletion failed: {error}")
        return False
