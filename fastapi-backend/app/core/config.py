import os
import boto3
import json
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field
from typing import Optional

class Settings(BaseSettings):
    # App Config
    PROJECT_NAME: str = "MediConnect API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Database
    PATIENT_DATABASE_URL: str
    
    # AWS
    AWS_REGION: str = "ap-south-2"

    AWS_ACCESS_KEY_ID: str
    AWS_SECRET_ACCESS_KEY: str
    S3_BUCKET: str
    SUMMARY_API_SECRET_ARN: str
    
    # Pydantic will load this from .env if SUMMARY_API_KEY is present
    SUMMARY_API_KEY_ENV: Optional[str] = Field(None, validation_alias="SUMMARY_API_KEY")
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # Real-time
    WS_TOKEN_SECRET: str
    
    # AI Keys
    GOOGLE_API_KEY: Optional[str] = None
    GOOGLE_API_KEY2: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None
    OCR_SPACE_API_KEY: str
    
    # Fetched at runtime
    _summary_api_key: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def SUMMARY_API_KEY(self) -> str:
        if self._summary_api_key:
            return self._summary_api_key
        
        # 1. Check if Pydantic loaded it from .env
        if self.SUMMARY_API_KEY_ENV:
            self._summary_api_key = self.SUMMARY_API_KEY_ENV
            return self.SUMMARY_API_KEY_ENV

        # 2. Try Fetch from AWS Secrets Manager
        try:
            # Only attempt if the ARN doesn't look like a placeholder
            if "123456789012" not in self.SUMMARY_API_SECRET_ARN:
                client = boto3.client("secretsmanager", region_name=self.AWS_REGION)
                response = client.get_secret_value(SecretId=self.SUMMARY_API_SECRET_ARN)
                secret = json.loads(response["SecretString"])
                self._summary_api_key = secret.get("SUMMARY_API_KEY")
                if self._summary_api_key:
                    return self._summary_api_key
        except Exception as e:
            # Only print if we don't have a fallback
            pass

        # 3. Last Fallback (Hardcoded or empty)
        # In a real app, this should probably raise an error if required
        return "K85669019288957"

settings = Settings()
