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
        response = r2_client.head_bucket(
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