import requests
import json
import random

BASE_URL = "http://localhost:8002/api/v1"

def test_patient_auth():
    print("Testing Patient Authentication with RDS...")
    
    # Generate random email to avoid conflicts
    rand_id = random.randint(1000, 9999)
    email = f"test_patient_{rand_id}@example.com"
    phone = f"555{rand_id}"
    password = "password123"
    
    # 1. Signup
    print(f"\n1. Attempting Signup for {email}...")
    signup_data = {
        "name": "Test Patient",
        "email": email,
        "password": password,
        "phone": phone,
        "dob": "1990-01-01",
        "gender": "MALE"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/patient/signup", json=signup_data)
        if response.status_code == 201:
            print("Signup Successful!")
            print(f"Response: {response.json()}")
        else:
            print(f"Signup Failed: {response.status_code}")
            print(response.text)
            return

        # 2. Login
        print(f"\n2. Attempting Login...")
        login_data = {
            "email": email,
            "password": password,
            "phone": phone
        }
        
        response = requests.post(f"{BASE_URL}/patient/login", json=login_data)
        if response.status_code == 200:
            print("Login Successful!")
            print(f"Token received: {response.json().get('access_token')[:10]}...")
            print("RDS Connection Verified.")
        else:
            print(f"Login Failed: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"Connection Error: {e}")
        print("Ensure the backend is running.")

if __name__ == "__main__":
    test_patient_auth()
