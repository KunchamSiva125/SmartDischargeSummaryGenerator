from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.models.medical_history import MedicalHistory
from app.models.patient import Patient
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import List, Optional

router = APIRouter(prefix="/medical-history", tags=["medical-history"])

class MedicalHistoryCreate(BaseModel):
    condition: str
    doctor_name: str
    treatment_date: datetime
    notes: Optional[str] = None

class MedicalHistoryResponse(BaseModel):
    id: int
    patient_id: int
    condition: str
    doctor_name: str
    treatment_date: datetime
    notes: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

@router.get("/{patient_id}", response_model=List[MedicalHistoryResponse])
async def get_medical_history(patient_id: int, db: AsyncSession = Depends(get_db)):
    """Fetch medical history for a patient."""
    stmt = select(MedicalHistory).where(MedicalHistory.patient_id == patient_id).order_by(MedicalHistory.treatment_date.desc())
    result = await db.execute(stmt)
    history = result.scalars().all()
    return history

@router.post("/{patient_id}", response_model=MedicalHistoryResponse, status_code=201)
async def create_medical_history(patient_id: int, history: MedicalHistoryCreate, db: AsyncSession = Depends(get_db)):
    """Add a new medical history entry for a patient."""
    # Verify patient exists
    stmt = select(Patient).where(Patient.id == patient_id)
    result = await db.execute(stmt)
    patient = result.scalars().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    new_history = MedicalHistory(
        patient_id=patient_id,
        condition=history.condition,
        doctor_name=history.doctor_name,
        treatment_date=history.treatment_date,
        notes=history.notes
    )
    
    db.add(new_history)
    await db.commit()
    await db.refresh(new_history)
    return new_history
