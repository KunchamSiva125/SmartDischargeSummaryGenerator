from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.models.health_report import HealthReport, ReportStatus
from app.models.patient import Patient
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import List, Optional

router = APIRouter(prefix="/health-reports", tags=["health-reports"])

class HealthReportCreate(BaseModel):
    title: str
    file_type: str
    file_size: str
    file_url: Optional[str] = None
    status: Optional[ReportStatus] = ReportStatus.PENDING

class HealthReportResponse(BaseModel):
    id: int
    patient_id: int
    title: str
    file_type: str
    file_size: str
    file_url: Optional[str]
    upload_date: datetime
    status: ReportStatus

    model_config = ConfigDict(from_attributes=True)

@router.get("/{patient_id}", response_model=List[HealthReportResponse])
async def get_health_reports(patient_id: int, db: AsyncSession = Depends(get_db)):
    """Fetch all health reports for a patient."""
    stmt = select(HealthReport).where(HealthReport.patient_id == patient_id).order_by(HealthReport.upload_date.desc())
    result = await db.execute(stmt)
    reports = result.scalars().all()
    return reports

@router.post("/{patient_id}", response_model=HealthReportResponse, status_code=201)
async def create_health_report(patient_id: int, report: HealthReportCreate, db: AsyncSession = Depends(get_db)):
    """Add a new health report for a patient."""
    # Verify patient exists
    stmt = select(Patient).where(Patient.id == patient_id)
    result = await db.execute(stmt)
    patient = result.scalars().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    new_report = HealthReport(
        patient_id=patient_id,
        title=report.title,
        file_type=report.file_type,
        file_size=report.file_size,
        file_url=report.file_url,
        status=report.status
    )
    
    db.add(new_report)
    await db.commit()
    await db.refresh(new_report)
    return new_report
