import os
import tempfile
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.models.summary import Summary
from app.models.patient import Patient
from app.services.ai_service import ai_service
from app.services.s3_service import s3_service
from app.services.pdf_service import pdf_service
from app.utils.aws_metrics import record_summary_time
from pydantic import BaseModel

from typing import List, Optional, Dict
import json
import logging
import time
from app.utils.aws_logger import logger

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/summary", tags=["summary"])

class SummaryCreate(BaseModel):
    patient_id: int

class SummarySmartCreate(BaseModel):
    primary_diagnosis: Optional[str] = ""
    secondary_diagnoses: Optional[str] = ""
    progress_notes: str
    lab_results: Optional[str] = ""
    imaging_reports: Optional[str] = ""
    physical_exam: Optional[str] = ""
    status_at_discharge: Optional[str] = ""
    medications: List[Dict] = []
    followup: Optional[str] = ""
    red_flags: Optional[str] = ""

@router.post("/generate")
async def generate_summary(
    request: SummaryCreate, 
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Trigger AI summary generation (Background task)."""
    # Verify patient exists
    patient = await db.get(Patient, request.patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    # Create empty summary record
    new_summary = Summary(patient_id=request.patient_id)
    db.add(new_summary)
    await db.commit()
    await db.refresh(new_summary)
    
    # Run AI generation in background
    background_tasks.add_task(process_ai_summary, new_summary.id, patient.id)
    
    logger.info(f"AI summary generation triggered for patient {request.patient_id}")
    return {"message": "Summary generation started", "summary_id": new_summary.id}

@router.post("/analyze-discharge-data")
async def analyze_medical_data(
    user_id: str, 
    category: Optional[str] = None,
    file: UploadFile = File(...)
):
    """Multimodal analysis of medical documents/images using Gemini and Mem0."""
    # Step 1: File saving
    with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{file.filename}") as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        # Step 2: Call AI service for multimodal analysis
        analysis = await ai_service.analyze_medical_data(user_id, tmp_path, category=category)
        return {"summary": analysis}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

@router.post("/generate-smart/{patient_id}")
async def generate_smart_summary(
    patient_id: str,
    request: SummarySmartCreate,
    db: AsyncSession = Depends(get_db)
):
    """Generate summary using comprehensive clinical data and provide smart insights."""
    try:
        # Handle PID label vs ID
        if patient_id.isdigit():
            stmt = select(Patient).where(Patient.id == int(patient_id))
        else:
            stmt = select(Patient).where(Patient.patient_id_label == patient_id)
            
        result = await db.execute(stmt)
        patient = result.scalars().first()

        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        # Call advanced AI service logic
        clinical_data = request.model_dump()
        clinical_data['patient_id'] = patient.id
        clinical_data['patient_name'] = patient.name
        clinical_data['patient_age'] = patient.age
        clinical_data['patient_gender'] = patient.gender
        
        start_time = time.time()
        logger.info(f"AI Summary generation started for patient {patient_id}")
        result = await ai_service.generate_smart(clinical_data)
        latency_ms = (time.time() - start_time) * 1000
        
        # Record metric to CloudWatch (Wrapped in extra try-except)
        try:
            record_summary_time(latency_ms)
        except:
            pass
        logger.info(f"AI Summary generated successfully for patient {patient_id} in {latency_ms:.2f}ms")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error while generating summary for patient {patient_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload-pdf/{patient_id}")
async def upload_pdf_to_s3(
    patient_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    """Receive a PDF from the frontend and upload it to S3."""
    try:
        # Resolve patient
        if patient_id.isdigit():
            stmt = select(Patient).where(Patient.id == int(patient_id))
        else:
            stmt = select(Patient).where(Patient.patient_id_label == patient_id)
            
        result = await db.execute(stmt)
        patient = result.scalars().first()

        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        # Read content
        content = await file.read()
        
        # Create S3 key
        filename = f"summaries/manual/{patient.patient_id_label or patient.id}/summary_{int(time.time())}.pdf"
        
        # Upload
        key = await s3_service.upload_file(content, filename)
        url = await s3_service.get_presigned_url(key)
        
        # Update patient record if needed
        patient.latest_summary_s3_key = key
        await db.commit()

        return {
            "message": "Upload successful",
            "key": key,
            "url": url
        }
    except Exception as e:
        logger.error(f"S3 Upload Failed for patient {patient_id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to upload to S3: {str(e)}")

async def process_ai_summary(summary_id: int, patient_id: int):
    """Background task to fetch AI summary, generate PDF, and notify via WS."""
    from app.db.base import async_session_local
    from app.main import manager # Circular import handled
    
    async with async_session_local() as db:
        start_time = time.time()
        summary = await db.get(Summary, summary_id)
        patient = await db.get(Patient, patient_id)
        
        # 1. AI Generation
        patient_data = {"name": patient.name, "diagnosis": patient.diagnosis}
        doctor_resp = await ai_service.generate_summary(patient_data, mode="doctor")
        patient_resp = await ai_service.generate_summary(patient_data, mode="patient")
        
        summary.doctor_summary_json = json.dumps(doctor_resp)
        summary.patient_summary_json = json.dumps(patient_resp)
        
        # 2. PDF Generation
        from datetime import date
        today_str = date.today().isoformat()
        pdf_bytes = await pdf_service.generate_pdf("discharge_summary.html", {"patient": patient, "summary": doctor_resp, "today_date": today_str})
        s3_key = f"summaries/patient_{patient.id}/summary_{summary_id}_{int(time.time())}.pdf"
        # Convert bytes to file-like object if needed or pass directly if supported
        # Boto3 put_object accepts bytes
        await s3_service.upload_file(pdf_bytes, s3_key)
        
        summary.s3_key = s3_key
        patient.latest_summary_s3_key = s3_key
        
        await db.commit()
        
        # 3. Notify via WebSocket
        await manager.broadcast(
            {"event": "summary-ready", "summary_id": summary_id, "patient_id": patient_id},
            channel=f"user_{patient_id}"
        )

        # 4. Push metrics
        try:
            latency_ms = (time.time() - start_time) * 1000
            record_summary_time(latency_ms)
        except:
            pass

        logger.info(f"AI summary generated successfully for patient {patient_id}")

@router.get("/{summary_id}")
async def get_summary(summary_id: int, db: AsyncSession = Depends(get_db)):
    summary = await db.get(Summary, summary_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")
    
    # Get presigned URL for PDF
    pdf_url = None
    if summary.s3_key:
        pdf_url = await s3_service.get_presigned_url(summary.s3_key)
        
    return {
        "id": summary.id,
        "doctor_summary": json.loads(summary.doctor_summary_json) if summary.doctor_summary_json else None,
        "patient_summary": json.loads(summary.patient_summary_json) if summary.patient_summary_json else None,
        "pdf_url": pdf_url,
        "approved": summary.approved
    }
