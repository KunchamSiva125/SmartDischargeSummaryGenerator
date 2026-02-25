import requests
import json
import random
import time

BASE_URL = "http://localhost:8000/api/v1"

def test_specialization_flow():
    print("Testing RDS Specialization Flow...")
    
    rand_id = random.randint(1000, 9999)
    # 1. Register a specialist doctor
    doctor_email = f"cardiologist_{rand_id}@hospital.com"
    doctor_data = {
        "name": "Dr. Heart Expert",
        "email": doctor_email,
        "password": "password123",
        "phone": "9988776655",
        "specialist": "Cardiologist"
    }
    
    print("\n1. Registering Doctor...")
    resp = requests.post(f"{BASE_URL}/auth/signup", json=doctor_data)
    if resp.status_code == 201:
        print("Doctor registered successfully")
        doctor_id = resp.json().get("id")
    else:
        print(f"Doctor registration failed: {resp.status_code}")
        print(resp.text)
        return

    # 2. Register a patient with matching diagnosis
    patient_email = f"patient_{rand_id}@example.com"
    patient_data = {
        "name": "Patient With Hypertension",
        "email": patient_email,
        "password": "password123",
        "phone": f"555{rand_id}",
        "dob": "1985-05-20",
        "gender": "MALE",
        "diagnosis": "Hypertension (High BP)"
    }
    
    print("\n2. Registering Patient with 'Hypertension'...")
    resp = requests.post(f"{BASE_URL}/patient/signup", json=patient_data)
    if resp.status_code == 201:
        print("Patient registered successfully")
        assigned_doctor = resp.json().get("assigned_doctor")
        if assigned_doctor == doctor_id:
            print(f"SUCCESS: Patient correctly assigned to Doctor ID {doctor_id}")
        else:
            print(f"FAILED: Expected Doctor ID {doctor_id}, got {assigned_doctor}")
    else:
        print(f"Patient registration failed: {resp.status_code}")
        print(resp.text)
        return

    # 3. Login as Patient and verify doctor_id
    print("\n3. Testing Patient Login...")
    login_data = {
        "email": patient_email,
        "password": "password123",
        "phone": f"555{rand_id}"
    }
    resp = requests.post(f"{BASE_URL}/patient/login", json=login_data)
    if resp.status_code == 200:
        p_data = resp.json()
        if p_data["user"]["doctor_id"] == doctor_id:
            print("SUCCESS: Login response contains correct doctor_id")
        else:
            print(f"FAILED: Login doctor_id mismatch: {p_data['user']['doctor_id']}")
    else:
        print(f"Patient login failed: {resp.status_code}")
        print(resp.text)

if __name__ == "__main__":
    test_specialization_flow()
