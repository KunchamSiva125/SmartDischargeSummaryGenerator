"""
Database migration script to create patient health data tables.
Run this script to create the patient_vitals, medical_history, and health_reports tables.
"""

import asyncio
from sqlalchemy import text
from app.db.base import engine

async def create_tables():
    async with engine.begin() as conn:
        # Create patient_vitals table
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS patient_vitals (
                id BIGSERIAL PRIMARY KEY,
                patient_id BIGINT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
                blood_sugar FLOAT,
                heart_rate INTEGER,
                blood_pressure_systolic INTEGER,
                blood_pressure_diastolic INTEGER,
                hemoglobin FLOAT,
                temperature FLOAT,
                recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_patient_vitals_patient FOREIGN KEY (patient_id) REFERENCES patients(id)
            );
        """))
        
        # Create medical_history table
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS medical_history (
                id BIGSERIAL PRIMARY KEY,
                patient_id BIGINT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
                condition VARCHAR(500) NOT NULL,
                doctor_name VARCHAR(255) NOT NULL,
                treatment_date TIMESTAMP NOT NULL,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_medical_history_patient FOREIGN KEY (patient_id) REFERENCES patients(id)
            );
        """))
        
        # Create health_reports table
        await conn.execute(text("""
            CREATE TABLE IF NOT EXISTS health_reports (
                id BIGSERIAL PRIMARY KEY,
                patient_id BIGINT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
                title VARCHAR(500) NOT NULL,
                file_type VARCHAR(50) NOT NULL,
                file_size VARCHAR(50) NOT NULL,
                file_url VARCHAR(1000),
                upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(20) DEFAULT 'PENDING',
                CONSTRAINT fk_health_reports_patient FOREIGN KEY (patient_id) REFERENCES patients(id)
            );
        """))
        
        # Create indexes for better query performance
        await conn.execute(text("CREATE INDEX IF NOT EXISTS idx_patient_vitals_patient_id ON patient_vitals(patient_id);"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS idx_medical_history_patient_id ON medical_history(patient_id);"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS idx_health_reports_patient_id ON health_reports(patient_id);"))
        
        print("✅ Successfully created patient health data tables!")

if __name__ == "__main__":
    asyncio.run(create_tables())
