import requests
import time
import json

BASE_URL = "http://localhost:8001/api/v1"

def test_summary_generation():
    print("Testing AI Summary Generation Logic...")
    
    # 1. Get a patient ID (using the first one found or create one)
    # Ideally reuse the one from previous test if possible, or list all
    try:
        patients_resp = requests.get(f"{BASE_URL}/patient/")
        if patients_resp.status_code != 200 or not patients_resp.json():
            print("No patients found. Please run seed_patient_data.py or test_rds_auth.py first.")
            return
        
        patient = patients_resp.json()[0]
        patient_id = patient['db_id']
        print(f"Using Patient: {patient['name']} (ID: {patient_id})")
        
        # 2. Trigger Generation
        print("\n1. Triggering Generation...")
        gen_resp = requests.post(f"{BASE_URL}/summary/generate", json={"patient_id": patient_id})
        
        if gen_resp.status_code == 200:
            summary_id = gen_resp.json()['summary_id']
            print(f"Generation Started. Summary ID: {summary_id}")
            
            # 3. Poll for completion (Mock AI is fast, but PDF gen might take a second)
            print("\n2. Polling for completion...")
            for i in range(10):
                time.sleep(2)
                summary_resp = requests.get(f"{BASE_URL}/summary/{summary_id}")
                if summary_resp.status_code == 200:
                    data = summary_resp.json()
                    if data.get('pdf_url'):
                        print("SUCCESS! PDF Generated and Uploaded.")
                        print(f"PDF URL: {data['pdf_url']}")
                        print(f"Doctor Summary Preview: {str(data.get('doctor_summary'))[:50]}...")
                        return
                    else:
                        print(f"Waiting... (Attempt {i+1}/10)")
                else:
                    print(f"Error fetching summary: {summary_resp.status_code}")
            
            print("Timed out waiting for PDF generation.")
            
        else:
            print(f"Failed to trigger generation: {gen_resp.status_code}")
            print(gen_resp.text)

    except Exception as e:
        print(f"Test Failed: {e}")
        print("Ensure backend is running.")

if __name__ == "__main__":
    test_summary_generation()
