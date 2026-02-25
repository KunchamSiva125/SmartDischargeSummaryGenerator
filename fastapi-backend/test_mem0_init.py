import logging
import os
from mem0 import Memory
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_mem0_init():
    google_api_key = os.getenv("GOOGLE_API_KEY")
    if not google_api_key:
        print("GOOGLE_API_KEY not found in .env")
        return

    config = {
        "vector_store": {
            "provider": "qdrant",
            "config": {"host": "localhost", "port": 6333}
        },
        "llm": {
            "provider": "google",
            "config": {
                "api_key": google_api_key,
                "model": "gemini-1.5-flash"
            }
        },
        "embedder": {
            "provider": "google",
            "config": {
                "api_key": google_api_key,
                "model": "models/embedding-001"
            }
        }
    }
    
    try:
        print("Attempting to initialize Mem0 with 'google' provider...")
        m = Memory.from_config(config)
        print("SUCCESS: Mem0 initialized with 'google' provider!")
        return
    except Exception as e:
        print(f"FAILED with 'google' provider: {e}")

    # Try 'gemini' as fallback
    config["llm"]["provider"] = "gemini"
    config["embedder"]["provider"] = "gemini"
    try:
        print("\nAttempting to initialize Mem0 with 'gemini' provider...")
        m = Memory.from_config(config)
        print("SUCCESS: Mem0 initialized with 'gemini' provider!")
    except Exception as e:
        print(f"FAILED with 'gemini' provider: {e}")

if __name__ == "__main__":
    test_mem0_init()
