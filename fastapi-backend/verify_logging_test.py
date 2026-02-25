import logging
import os
import sys

# Add the current directory to sys.path to import app
sys.path.append(os.getcwd())

try:
    from app.main import logger
    print("Successfully imported logger from app.main")
    
    logger.info("Test log message from verification script")
    print("Logged a test message.")
    
    # Check where it went
    from app.main import LOG_FILE
    print(f"Expected log file: {LOG_FILE}")
    
    if os.path.exists(LOG_FILE):
        with open(LOG_FILE, 'r') as f:
            content = f.read()
            if "Test log message from verification script" in content:
                print("SUCCESS: Log message found in file.")
            else:
                print("FAILURE: Log message NOT found in file.")
    else:
        print(f"FAILURE: Log file {LOG_FILE} does not exist.")

except Exception as e:
    print(f"An error occurred during verification: {e}")
