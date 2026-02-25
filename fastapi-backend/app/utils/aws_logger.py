import logging
import watchtower
import boto3
import os
from app.core.config import settings

# --- Configuration ---
LOG_GROUP = "/smart-discharge/app"
STREAM_NAME = "fastapi-ec2"
AWS_REGION = settings.AWS_REGION

# Setup local fallback logging
LOG_FILE = "/var/log/fastapi.log"
try:
    log_dir = os.path.dirname(LOG_FILE)
    if log_dir and not os.path.exists(log_dir):
        os.makedirs(log_dir, exist_ok=True)
except Exception:
    LOG_FILE = "fastapi.log"

logging.basicConfig(
    filename=LOG_FILE,
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

# Initialize AWS Session and Client
session = boto3.Session(
    region_name=AWS_REGION,
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
)
cw_client = session.client("logs")

# Initialize logger
logger = logging.getLogger("SmartDischarge")
logger.setLevel(logging.INFO)

# Add CloudWatch handler (Using boto3_client and log_group_name for compatibility)
cw_handler = watchtower.CloudWatchLogHandler(
    log_group_name=LOG_GROUP,
    log_stream_name=STREAM_NAME,
    boto3_client=cw_client,
    send_interval=30,
    create_log_group=True
)
logger.addHandler(cw_handler)

# Also add to the root logger to catch logs from other modules
logging.getLogger().addHandler(cw_handler)

# Optional: also log to console
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)
formatter = logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
console_handler.setFormatter(formatter)
logger.addHandler(console_handler)
