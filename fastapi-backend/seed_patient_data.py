import asyncio
import os
from datetime import datetime, timedelta
from app.db.base import async_session_local
from app.models.patient import Patient
from app.models.vital import PatientVital
from app.models.medical_history import MedicalHistory
from app.models.health_report import HealthReport, ReportStatus
from sqlalchemy import select

# Ensure we can import app modules
import sys
sys.path.append(os.getcwd())

async def seed_data():
    async with async_session_local() as db:
        # 1. Find a patient (or create one if none exists)
        stmt = select(Patient).limit(1)
        result = await db.execute(stmt)
        patient = result.scalars().first()
        
        if not patient:
            print("No patient found. Please signup a patient first via the frontend.")
            return

        print(f"Seeding data for patient: {patient.name} (ID: {patient.id})")

        # 2. Seed Vitals
        vitals = [
            PatientVital(
                patient_id=patient.id,
                blood_sugar=110,
                heart_rate=72,
                blood_pressure_systolic=120,
                blood_pressure_diastolic=80,
                hemoglobin=13.5,
                temperature=98.6,
                recorded_at=datetime.utcnow()
            ),
            PatientVital(
                patient_id=patient.id,
                blood_sugar=140, # High
                heart_rate=88,
                blood_pressure_systolic=130,
                blood_pressure_diastolic=85,
                hemoglobin=13.2,
                temperature=99.1,
                recorded_at=datetime.utcnow() - timedelta(days=1)
            )
        ]
        db.add_all(vitals)
        
        # 3. Seed Medical History
        history = [
            MedicalHistory(
                patient_id=patient.id,
                condition="Hypertension",
                doctor_name="Dr. Smith",
                treatment_date=datetime.utcnow() - timedelta(days=30),
                notes="Prescribed medication."
            ),
             MedicalHistory(
                patient_id=patient.id,
                condition="Type 2 Diabetes",
                doctor_name="Dr. Jones",
                treatment_date=datetime.utcnow() - timedelta(days=365),
                notes="Diagnosed."
            )
        ]
        db.add_all(history)

        # 4. Seed Health Reports
        reports = [
            HealthReport(
                patient_id=patient.id,
                title="Blood Test Report",
                file_type="PDF",
                file_size="2.4 MB",
                status=ReportStatus.COMPLETED,
                file_url="http://example.com/report.pdf",
                upload_date=datetime.utcnow()
            ),
            HealthReport(
                patient_id=patient.id,
                title="X-Ray Scan",
                file_type="JPG",
                file_size="5.1 MB",
                status=ReportStatus.PENDING,
                upload_date=datetime.utcnow() - timedelta(days=2)
            )
        ]
        db.add_all(reports)

        await db.commit()
        print("Data seeded successfully!")

if __name__ == "__main__":
    if os.name == 'nt':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(seed_data())
