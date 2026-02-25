from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.models.vital import PatientVital
from app.models.patient import Patient
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import List, Optional

router = APIRouter(prefix="/vitals", tags=["vitals"])

class VitalCreate(BaseModel):
    blood_sugar: Optional[float] = None
    heart_rate: Optional[int] = None
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    hemoglobin: Optional[float] = None
    temperature: Optional[float] = None

class VitalResponse(BaseModel):
    id: int
    patient_id: int
    blood_sugar: Optional[float]
    heart_rate: Optional[int]
    blood_pressure_systolic: Optional[int]
    blood_pressure_diastolic: Optional[int]
    hemoglobin: Optional[float]
    temperature: Optional[float]
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)

@router.get("/{patient_id}", response_model=List[VitalResponse])
async def get_patient_vitals(patient_id: int, db: AsyncSession = Depends(get_db)):
    """Fetch all vital signs for a patient."""
    stmt = select(PatientVital).where(PatientVital.patient_id == patient_id).order_by(PatientVital.recorded_at.desc())
    result = await db.execute(stmt)
    vitals = result.scalars().all()
    return vitals

@router.post("/{patient_id}", response_model=VitalResponse, status_code=201)
async def create_vital_reading(patient_id: int, vital: VitalCreate, db: AsyncSession = Depends(get_db)):
    """Add a new vital reading for a patient."""
    # Verify patient exists
    stmt = select(Patient).where(Patient.id == patient_id)
    result = await db.execute(stmt)
    patient = result.scalars().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    new_vital = PatientVital(
        patient_id=patient_id,
        blood_sugar=vital.blood_sugar,
        heart_rate=vital.heart_rate,
        blood_pressure_systolic=vital.blood_pressure_systolic,
        blood_pressure_diastolic=vital.blood_pressure_diastolic,
        hemoglobin=vital.hemoglobin,
        temperature=vital.temperature
    )
    
    db.add(new_vital)
    await db.commit()
    await db.refresh(new_vital)
    return new_vital
