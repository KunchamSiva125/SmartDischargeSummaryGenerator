import asyncio
from sqlalchemy import select, func
from app.db.base import async_session_local
from app.models.user import User
from app.models.patient import Patient
from app.models.summary import Summary

async def check_counts():
    async with async_session_local() as db:
        doctors = await db.execute(select(func.count(User.id)).where(User.role == 'DOCTOR'))
        patients = await db.execute(select(func.count(Patient.id)))
        summaries = await db.execute(select(func.count(Summary.id)))
        
        print(f"Doctors: {doctors.scalar()}")
        print(f"Patients: {patients.scalar()}")
        print(f"Summaries: {summaries.scalar()}")

if __name__ == "__main__":
    asyncio.run(check_counts())
