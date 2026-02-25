import boto3
from botocore.exceptions import ClientError
from app.core.config import settings
import os

class S3Service:
    def __init__(self):
        from botocore.config import Config
        self.s3_client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION,
            endpoint_url=f"https://s3.{settings.AWS_REGION}.amazonaws.com",
            config=Config(signature_version='s3v4')
        )
        self.bucket_name = settings.S3_BUCKET

    async def upload_file(self, file_content: bytes, file_name: str, content_type: str = "application/pdf") -> str:
        """Upload file content to S3 and return the S3 key."""
        try:
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=file_name,
                Body=file_content,
                ContentType=content_type
            )
            return file_name
        except ClientError as e:
            print(f"S3 Upload Error: {e}")
            raise e

    async def get_presigned_url(self, file_key: str, expires_in: int = 3600) -> str:
        """Generate a presigned URL to share an S3 object."""
        try:
            response = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': file_key},
                ExpiresIn=expires_in
            )
            return response
        except ClientError as e:
            print(f"S3 Presigned URL Error: {e}")
            return ""

s3_service = S3Service()
