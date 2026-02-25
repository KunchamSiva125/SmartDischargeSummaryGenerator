# aws_clients.py
import boto3
import os
from app.core.config import settings

# Initialize a reusable CloudWatch client for the entire app
cloudwatch = boto3.client(
    "cloudwatch", 
    region_name=os.getenv("AWS_DEFAULT_REGION", settings.AWS_REGION),
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
)
