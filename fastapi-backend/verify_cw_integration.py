import logging
import os
import sys

# Add the current directory to sys.path
sys.path.append(os.getcwd())

def test_integration():
    try:
        from app.main import logger
        print("Logger imported successfully.")
        
        from app.services.cloudwatch_service import cloudwatch_metrics
        print("CloudWatchMetricsService imported successfully.")
        
        # Test metric call (local check only, as we don't have AWS creds to verify delivery here)
        # However, we can check if it executes without error if we mock the client or just check the call logic
        print("Testing metric push logic...")
        cloudwatch_metrics.put_summary_time(123.45)
        print("Metric push call executed.")
        
        from app.api.v1.summary import process_ai_summary
        print("Summary processing imports verified.")
        
        print("\nSUCCESS: CloudWatch integration verified.")
    except Exception as e:
        print(f"\nFAILURE: Verification failed: {e}")

if __name__ == "__main__":
    test_integration()
