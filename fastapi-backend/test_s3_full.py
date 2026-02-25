import requests
import json
import random
import time
import asyncio

BASE_URL = "http://localhost:8000/api/v1"

def test_s3_flow():
    print("Testing AWS S3 PDF Flow...")

    rand_id = random.randint(1000, 9999)
    # 1. Register a Patient
    patient_email = f"s3_patient_{rand_id}@example.com"
    patient_data = {
        "name": f"S3 Test Patient {rand_id}",
        "email": patient_email,
        "password": "password123",
        "phone": f"666{rand_id}",
        "dob": "1990-01-01",
        "gender": "FEMALE",
        "diagnosis": "Asthma" # Should assign Pulmonologist
    }
    
    print("\n1. Registering Patient...")
    resp = requests.post(f"{BASE_URL}/patient/signup", json=patient_data)
    if resp.status_code != 201:
        print(f"Registration Failed: {resp.text}")
        return
    
    patient_id = resp.json().get("patient_id") # This is likely the label "PID-XXX"
    print(f"Patient Registered: {patient_id}")

    # Depending on implementation, we might need actual DB ID for summary generation
    # Let's get the profile to get the DB ID
    resp = requests.post(f"{BASE_URL}/patient/login", json={"email": patient_email, "password": "password123", "phone": f"666{rand_id}"})
    if resp.status_code != 200:
        print(f"Login Failed: {resp.text}")
        return
        
    db_id = resp.json()["user"]["id"]
    print(f"DB ID: {db_id}")

    # 2. Trigger Summary Generation
    print("\n2. Triggering AI Summary Generation...")
    summary_data = {
        "patient_id": db_id
    }
    resp = requests.post(f"{BASE_URL}/summary/generate", json=summary_data)
    if resp.status_code != 200:
        print(f"Summary Generation Failed: {resp.text}")
        return
        
    summary_id = resp.json().get("summary_id")
    print(f"Summary Task Started. Summary ID: {summary_id}")
    
    # 3. Wait for Background Task (AI + PDF + S3)
    print("Waiting for background processing (15s)...")
    time.sleep(15)

    # 4. Check if Summary has S3 Key and Download URL
    print("\n4. Verifying S3 Key in Summary...")
    resp = requests.get(f"{BASE_URL}/summary/{summary_id}")
    if resp.status_code == 200:
        data = resp.json()
        print(f"Summary Status: Approved={data.get('approved')}")
        pdf_url = data.get("pdf_url")
        if pdf_url and "amazonaws.com" in pdf_url:
            print(f"SUCCESS: PDF URL found in summary: {pdf_url[:50]}...")
        else:
            print("FAILED: PDF URL missing or invalid in summary response.")
            print(data)
    else:
        print(f"Get Summary Failed: {resp.text}")

    # 5. Check Patient Profile for Latest Summary
    print("\n5. Verifying Latest Summary Link in Patient Profile...")
    resp = requests.get(f"{BASE_URL}/patient/{db_id}/latest-summary")
    if resp.status_code == 200:
        data = resp.json()
        download_url = data.get("download_url")
        if download_url and "amazonaws.com" in download_url:
            print(f"SUCCESS: Latest summary URL found: {download_url[:50]}...")
        else:
            print("FAILED: Download URL missing or invalid.")
    else:
        print(f"Get Latest Summary Failed: {resp.status_code} - {resp.text}")

if __name__ == "__main__":
    test_s3_flow()
