
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy import text
import os
import sys

# Add parent dir to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.config import settings
from app.db.base import Base
from app.models.patient import Patient, PatientStatus, Gender
from datetime import datetime

async def init_db():
    print(f"Connecting to {settings.PATIENT_DATABASE_URL}...")
    engine = create_async_engine(settings.PATIENT_DATABASE_URL, echo=True)
    
    async with engine.begin() as conn:
        print("Creating tables...")
        await conn.run_sync(Base.metadata.create_all)
        print("Tables created successfully.")

    async_session = async_sessionmaker(engine, expire_on_commit=False)
    
    async with async_session() as session:
        print("Checking for existing patients...")
        result = await session.execute(text("SELECT count(*) FROM patients"))
        count = result.scalar()
        print(f"Found {count} patients.")
        
        if count == 0:
            print("Inserting test patient...")
            test_patient = Patient(
                patient_id_label="PID-001",
                name="Test Patient",
                age=30,
                gender=Gender.MALE,
                contact_number="1234567890",
                ward="Ward A",
                admission_date=datetime.utcnow().date(),
                diagnosis="Fever",
                status=PatientStatus.ADMITTED
            )
            session.add(test_patient)
            await session.commit()
            print("Test patient inserted.")

    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(init_db())
