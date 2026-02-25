# utils/aws_metrics.py
from app.utils.aws_clients import cloudwatch
from datetime import datetime, UTC

def record_summary_time(latency_ms: float):
    """
    Sends SummaryGenerationTime metric to CloudWatch with 'Environment=Prod' dimension.
    Wrapped in try-except to handle AccessDenied or other connection errors gracefully.
    """
    try:
        cloudwatch.put_metric_data(
            Namespace='SmartDischarge/App',
            MetricData=[{
                'MetricName': 'SummaryGenerationTime',
                'Dimensions': [{'Name': 'Environment', 'Value': 'Prod'}],
                'Timestamp': datetime.now(UTC),
                'Value': latency_ms,
                'Unit': 'Milliseconds'
            }]
        )
    except Exception as e:
        # Import logger here to avoid potential circular dependency if any
        import logging
        logging.getLogger(__name__).warning(f"Failed to record CloudWatch metric: {e}")
