import logging
import sys

# Configure logging to stdout
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    stream=sys.stdout
)
logger = logging.getLogger("backend_runner")

print("--- BACKEND STARTUP SEQUENCE ---")
try:
    print("1. Importing FastAPI and Uvicorn...")
    from fastapi import FastAPI
    import uvicorn
    
    print("2. Importing app.main...")
    from app.main import app
    
    print("3. Starting Uvicorn on port 8000...")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="debug")
except Exception as e:
    print(f"FAILED TO START: {e}")
    import traceback
    traceback.print_exc()
