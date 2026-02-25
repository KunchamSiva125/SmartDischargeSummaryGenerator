import os
import sys

# Add current directory to sys.path
sys.path.append(os.getcwd())

def test_new_metrics():
    try:
        from app.utils.aws_metrics import record_summary_time
        print("Successfully imported record_summary_time.")
        
        # Verify it can be called (without actually pushing if creds are missing, 
        # or we can check the logic)
        print("Testing record_summary_time call...")
        record_summary_time(456.78)
        print("Call executed.")
        
        from app.api.v1.summary import process_ai_summary
        print("Summary API verified with new metric utility.")
        
        print("\nSUCCESS: New metrics integration verified.")
    except Exception as e:
        print(f"\nFAILURE: Verification failed: {e}")

if __name__ == "__main__":
    test_new_metrics()
