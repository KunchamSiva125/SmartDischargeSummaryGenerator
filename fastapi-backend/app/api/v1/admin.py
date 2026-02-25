from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.core.dependencies import get_current_admin
from app.models.otp import OTPLog
from app.models.audit import AuditLog
from app.utils.security import decrypt_otp
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional
import boto3
from app.core.config import settings

router = APIRouter(prefix="/admin", tags=["admin"])

class RevealRequest(BaseModel):
    reason: str

from app.models.user import User, UserRole
from app.models.patient import Patient
from app.models.summary import Summary
from app.core.security import get_password_hash

class AdminSignupRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None

@router.post("/signup", status_code=201)
async def signup_admin(request: AdminSignupRequest, db: AsyncSession = Depends(get_db)):
    """Admin registration."""
    stmt = select(User).where(User.email == request.email)
    result = await db.execute(stmt)
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=request.name,
        email=request.email,
        password_hash=get_password_hash(request.password),
        phone=request.phone,
        role=UserRole.ADMIN
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return {"message": "Admin registered successfully", "id": new_user.id}

@router.get("/doctors")
async def get_doctors(db: AsyncSession = Depends(get_db), admin = Depends(get_current_admin)):
    """List all doctors with enhanced details."""
    stmt = select(User).where(User.role == UserRole.DOCTOR)
    result = await db.execute(stmt)
    doctors = result.scalars().all()
    return [{
        "id": doc.id,
        "name": doc.name,
        "email": doc.email,
        "specialization": getattr(doc, 'specialization', 'General'),
        "status": "Active", # Can be extended with real status if available
        "phone": doc.phone
    } for doc in doctors]

@router.get("/patients")
async def get_patients(db: AsyncSession = Depends(get_db), admin = Depends(get_current_admin)):
    """List all patients with RDS data."""
    stmt = select(Patient).order_by(Patient.id.desc())
    result = await db.execute(stmt)
    patients = result.scalars().all()
    return [{
        "id": p.id,
        "id_label": p.patient_id_label,
        "name": p.name,
        "email": p.email,
        "status": p.status,
        "admission": p.admission_date.isoformat() if p.admission_date else None
    } for p in patients]

@router.get("/summaries")
async def get_summaries(db: AsyncSession = Depends(get_db), admin = Depends(get_current_admin)):
    """List all summaries from Summary table and Patient.latest_summary_s3_key."""
    # 1. Fetch from Summary table
    stmt = select(Summary, Patient.name.label("patient_name"), User.name.label("doctor_name"))\
        .join(Patient, Summary.patient_id == Patient.id)\
        .outerjoin(User, Summary.doctor_id == User.id)\
        .order_by(Summary.created_at.desc())
    
    result = await db.execute(stmt)
    rows = result.all()
    
    summaries = [{
        "id": f"S-{row.Summary.id}",
        "patient": row.patient_name,
        "doctor": row.doctor_name or "System",
        "date": row.Summary.created_at.date().isoformat(),
        "approved": row.Summary.approved,
        "has_file": bool(row.Summary.s3_key),
        "s3_key": row.Summary.s3_key
    } for row in rows]

    # 2. Also fetch from Patient.latest_summary_s3_key if not already in summaries list
    stmt_p = select(Patient).where(Patient.latest_summary_s3_key != None)
    result_p = await db.execute(stmt_p)
    patients_with_summaries = result_p.scalars().all()
    
    existing_keys = {s["s3_key"] for s in summaries if s["s3_key"]}
    
    for p in patients_with_summaries:
        if p.latest_summary_s3_key not in existing_keys:
            summaries.append({
                "id": f"P-{p.id}",
                "patient": p.name,
                "doctor": "System (Legacy)",
                "date": p.admission_date.isoformat() if p.admission_date else "N/A",
                "approved": True,
                "has_file": True,
                "s3_key": p.latest_summary_s3_key
            })
            
    return summaries

@router.get("/summary-url/{summary_id}")
async def get_summary_presigned_url(summary_id: str, db: AsyncSession = Depends(get_db), admin = Depends(get_current_admin)):
    """Generate a presigned URL for S3 summary (supports S- and P- prefixes)."""
    from botocore.config import Config
    s3_key = None
    
    if summary_id.startswith("S-"):
        # From Summary table
        sid = int(summary_id.split("-")[1])
        stmt = select(Summary).where(Summary.id == sid)
        result = await db.execute(stmt)
        summary = result.scalars().first()
        if summary:
            s3_key = summary.s3_key
    elif summary_id.startswith("P-"):
        # From Patient table (legacy/fallback)
        pid = int(summary_id.split("-")[1])
        stmt = select(Patient).where(Patient.id == pid)
        result = await db.execute(stmt)
        patient = result.scalars().first()
        if patient:
            s3_key = patient.latest_summary_s3_key
    else:
        # Fallback for old integer-only calls
        try:
            sid = int(summary_id)
            stmt = select(Summary).where(Summary.id == sid)
            result = await db.execute(stmt)
            summary = result.scalars().first()
            if summary:
                s3_key = summary.s3_key
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid summary ID format")

    if not s3_key:
        raise HTTPException(status_code=404, detail="Summary document not found or S3 key missing")
    
    try:
        # Explicitly use regional endpoint and S3V4 for ap-south-2
        s3_client = boto3.client(
            "s3",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            endpoint_url=f"https://s3.{settings.AWS_REGION}.amazonaws.com",
            config=Config(signature_version='s3v4')
        )
        
        url = s3_client.generate_presigned_url(
            'get_object',
            Params={
                'Bucket': settings.S3_BUCKET, 
                'Key': s3_key,
                'ResponseContentDisposition': f'attachment; filename=summary_{summary_id}.pdf'
            },
            ExpiresIn=3600
        )
        return {"url": url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate S3 URL: {str(e)}")

# Existing Revealed OTP endpoints...
@router.get("/otp-logs")
async def get_otp_logs(db: AsyncSession = Depends(get_db), admin = Depends(get_current_admin)):
    """Retrieve all OTP logs for auditing."""
    stmt = select(OTPLog).order_by(OTPLog.created_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()

@router.post("/reveal-otp/{log_id}")
async def reveal_otp(log_id: int, request: RevealRequest, db: AsyncSession = Depends(get_db), admin = Depends(get_current_admin)):
    """Securely reveal an encrypted OTP (Admin only)."""
    stmt = select(OTPLog).where(OTPLog.id == log_id)
    result = await db.execute(stmt)
    log = result.scalars().first()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    if not log.encrypted_otp:
        raise HTTPException(status_code=400, detail="No encrypted OTP available for this log")
        
    try:
        decrypted_otp = decrypt_otp(log.encrypted_otp)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Decryption failed: {str(e)}")
    
    # Audit trail
    audit = AuditLog(
        user_id=admin.id,
        action="ADMIN_REVEAL_OTP",
        resource="OTPLog",
        resource_id=str(log_id),
        details=f"Reason: {request.reason}"
    )
    db.add(audit)
    await db.commit()
    
    return {"otp": decrypted_otp}

@router.get("/logs")
async def get_cloudwatch_logs(admin = Depends(get_current_admin)):
    """Fetch recent logs from AWS CloudWatch."""
    try:
        cw_client = boto3.client(
            "logs",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
        )
        
        response = cw_client.filter_log_events(
            logGroupName="medical-app-logs",
            limit=10,
            interleaved=True
        )
        
        return [{
            "message": event.get("message"),
            "timestamp": event.get("timestamp"),
            "event_id": event.get("eventId")
        } for event in response.get("events", [])]
        
    except Exception as e:
        print(f"CloudWatch Error: {e}")
        return [{
            "message": f"System Status: Active (Logs unavailable: {str(e)})", 
            "timestamp": int(datetime.now().timestamp() * 1000),
            "event_id": "error"
        }]
