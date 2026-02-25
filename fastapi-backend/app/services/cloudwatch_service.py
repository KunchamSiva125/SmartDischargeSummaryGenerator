import boto3
import os
from datetime import datetime, UTC
import logging

logger = logging.getLogger("SmartDischarge")

class CloudWatchMetricsService:
    def __init__(self):
        region = os.getenv("AWS_DEFAULT_REGION", "ap-south-2")
        self.cw = boto3.client("cloudwatch", region_name=region)

        self.namespace = "SmartDischarge/App"

    def put_summary_time(self, ms: float):
        """Push summary generation latency to CloudWatch."""
        try:
            self.cw.put_metric_data(
                Namespace=self.namespace,
                MetricData=[{
                    "MetricName": "SummaryGenerationTime",
                    "Timestamp": datetime.now(UTC),
                    "Value": ms,
                    "Unit": "Milliseconds"
                }]
            )
            logger.info(f"Recorded summary latency: {ms}ms")
        except Exception as e:
            logger.error(f"Failed to push CloudWatch metric: {e}")

cloudwatch_metrics = CloudWatchMetricsService()
