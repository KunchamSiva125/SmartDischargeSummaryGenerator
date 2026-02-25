import asyncio
import os
import json
from dotenv import load_dotenv

# Load env to get keys
load_dotenv()

# Set up logging to avoid noise
import logging
logging.basicConfig(level=logging.ERROR)

async def test_ai_feature():
    print("--- Testing Smart AI Summary & Memory ---")
    
    # Import inside to ensure env is loaded
    from app.services.ai_service import ai_service
    
    # Mock clinical data
    clinical_data = {
        "patient_id": "PID-TEST-001",
        "patient_name": "John Doe",
        "patient_age": 45,
        "patient_gender": "Male",
        "progress_notes": "Patient recovering from minor surgery. Blood pressure stable.",
        "lab_results": "HB: 14.5 (Normal), WBC: 8,000 (Normal)",
        "red_flags": "High fever\nPersistent pain"
    }
    
    print("\n1. Testing generate_smart...")
    try:
        result = await ai_service.generate_smart(clinical_data)
        if "summary" in result and "failed" not in result["summary"].lower():
            print("SUCCESS: Summary generated!")
            # print(f"Summary Snippet: {result['summary'][:100]}...")
        else:
            print(f"FAILED: {result.get('summary')}")
    except Exception as e:
        print(f"ERROR: {e}")

    print("\n2. Testing Memory recall (Simulated)...")
    try:
        if ai_service.user_memory:
            # Add a specific memory
            ai_service.user_memory.add("Patient is allergic to Penicillin.", user_id="PID-TEST-001")
            # Search for it
            memories = ai_service.user_memory.search(query="allergies", user_id="PID-TEST-001")
            if memories:
                print(f"SUCCESS: Memory found! Count: {len(memories)}")
            else:
                print("FAILED: Memory not found.")
        else:
            print("SKIPPED: Mem0/Qdrant not initialized (Local test might fail if Qdrant isn't running).")
    except Exception as e:
        print(f"ERROR during memory test: {e}")

if __name__ == "__main__":
    asyncio.run(test_ai_feature())
