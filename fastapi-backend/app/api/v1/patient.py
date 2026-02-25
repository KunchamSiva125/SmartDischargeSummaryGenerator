from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.models.patient import Patient
from app.models.otp import OTPLog
from app.models.summary import Summary
from datetime import datetime, timedelta, UTC
from pydantic import BaseModel
from typing import List

from app.core.security import get_password_hash, create_access_token, verify_password
from app.models.user import User, UserRole
from app.utils.specialization import get_specialist_for_diagnosis
from typing import List, Optional
from app.services.s3_service import s3_service

router = APIRouter(prefix="/patient", tags=["patient"])

class ConsentRequest(BaseModel):
    consented: bool

class PatientCreate(BaseModel):
    name: str
    email: str
    password: str
    phone: str
    dob: str
    gender: str
    diagnosis: Optional[str] = None
    service: Optional[str] = None

class PatientLoginRequest(BaseModel):
    email: str
    password: str
    phone: str

@router.post("/signup", status_code=201)
async def signup_patient(
    request: PatientCreate, 
    db: AsyncSession = Depends(get_db)
):
    """Patient registration using direct RDS storage."""
    # Check if user exists
    stmt = select(Patient).where(Patient.email == request.email)
    result = await db.execute(stmt)
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered")

    # Generate PID label
    stmt = select(Patient).order_by(Patient.id.desc()).limit(1)
    result = await db.execute(stmt)
    last_patient = result.scalars().first()
    
    next_id = 1
    if last_patient:
        try:
            next_id = int(last_patient.patient_id_label.split('-')[1]) + 1
        except:
            next_id = last_patient.id + 1
    
    pid_label = f"PID-{next_id:03d}"
    
    dob_date = datetime.strptime(request.dob, "%Y-%m-%d").date()
    today = datetime.now(UTC).date()
    age = today.year - dob_date.year - ((today.month, today.day) < (dob_date.month, dob_date.day))

    # Create Patient object
    new_patient = Patient(
        patient_id_label=pid_label,
        name=request.name,
        email=request.email,
        password_hash=get_password_hash(request.password),
        age=age,
        dob=dob_date,
        gender=request.gender,
        contact_number=request.phone,
        service=request.service,
        diagnosis=request.diagnosis,
        admission_date=datetime.now(UTC).date()
    )
    
    # Matching Specialist Logic (Querying Doctor DB)
    if request.diagnosis:
        specialist_type = get_specialist_for_diagnosis(request.diagnosis)
        # Use same db session to find specialist
        stmt = select(User).where(User.specialization == specialist_type, User.role == UserRole.DOCTOR)
        result = await db.execute(stmt)
        specialist = result.scalars().first()
        if specialist:
            new_patient.doctor_id = specialist.id

    db.add(new_patient)
    await db.commit()
    await db.refresh(new_patient)
    return {"message": "Patient registered successfully", "patient_id": new_patient.patient_id_label, "assigned_doctor": new_patient.doctor_id}

@router.post("/login")
async def login_patient(
    request: PatientLoginRequest, 
    db: AsyncSession = Depends(get_db)
):
    """Patient login using direct RDS verification."""
    stmt = select(Patient).where(Patient.email == request.email)
    result = await db.execute(stmt)
    patient = result.scalars().first()
    
    if not patient or not verify_password(request.password, patient.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify phone match
    if patient.contact_number != request.phone:
        raise HTTPException(status_code=401, detail="Phone number does not match our records")
    
    # Update specialist if not assigned (Querying Doctor DB)
    if not patient.doctor_id and patient.diagnosis:
        specialist_type = get_specialist_for_diagnosis(patient.diagnosis)
        stmt = select(User).where(User.specialization == specialist_type, User.role == UserRole.DOCTOR)
        result = await db.execute(stmt)
        specialist = result.scalars().first()
        if specialist:
            patient.doctor_id = specialist.id
            await db.commit()

    token = create_access_token(subject=patient.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": patient.id,
            "name": patient.name,
            "email": patient.email,
            "role": "PATIENT",
            "phone": patient.contact_number,
            "doctor_id": patient.doctor_id
        }
    }

@router.get("/", response_model=List[dict])
async def list_patients(db: AsyncSession = Depends(get_db)):
    """List all patients."""
    stmt = select(Patient).order_by(Patient.admission_date.desc())
    result = await db.execute(stmt)
    patients = result.scalars().all()
    return [
        {
            "id": p.patient_id_label,
            "db_id": p.id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "contact_number": p.contact_number,
            "ward": p.ward,
            "diagnosis": p.diagnosis,
            "status": p.status,
            "admission_date": p.admission_date.isoformat() if p.admission_date else None
        } for p in patients
    ]

@router.post("/", status_code=201)
async def create_patient(request: PatientCreate, db: AsyncSession = Depends(get_db)):
    """Create a new patient record."""
    # Generate PID label
    stmt = select(Patient).order_by(Patient.id.desc()).limit(1)
    result = await db.execute(stmt)
    last_patient = result.scalars().first()
    
    next_id = 1
    if last_patient:
        next_id = int(last_patient.patient_id_label.split('-')[1]) + 1
    
    pid_label = f"PID-{next_id:03d}"
    
    new_patient = Patient(
        patient_id_label=pid_label,
        name=request.name,
        age=request.age,
        gender=request.gender,
        contact_number=request.contact_number,
        ward=request.ward,
        diagnosis=request.diagnosis,
        admission_date=datetime.now(UTC).date()
    )
    
    db.add(new_patient)
    await db.commit()
    await db.refresh(new_patient)
    return new_patient

@router.get("/me")
async def get_patient_profile(phone: str, db: AsyncSession = Depends(get_db)):
    """Fetch patient profile based on verified phone number."""
    stmt = select(Patient).where(Patient.contact_number == phone)
    result = await db.execute(stmt)
    patient = result.scalars().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    return patient

@router.get("/{patient_id}")
async def get_patient_details(patient_id: str, db: AsyncSession = Depends(get_db)):
    """Fetch patient details by numeric ID or PID label."""
    if patient_id.isdigit():
        stmt = select(Patient).where(Patient.id == int(patient_id))
    else:
        stmt = select(Patient).where(Patient.patient_id_label == patient_id)
        
    result = await db.execute(stmt)
    patient = result.scalars().first()
    
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    return patient

@router.get("/timeline/{patient_id}")
async def get_patient_timeline(patient_id: int, db: AsyncSession = Depends(get_db)):
    """Fetch health timeline (summaries)."""
    stmt = select(Summary).where(Summary.patient_id == patient_id).order_by(Summary.created_at.desc())
    result = await db.execute(stmt)
    summaries = result.scalars().all()
    return summaries

@router.post("/consent/{otp_log_id}")
async def give_consent(otp_log_id: int, request: ConsentRequest, db: AsyncSession = Depends(get_db)):
    """Patient gives consent for Admin to see the OTP."""
    otp_log = await db.get(OTPLog, otp_log_id)
    if not otp_log:
        raise HTTPException(status_code=404, detail="OTP log not found")
        
    otp_log.patient_consented = request.consented
    otp_log.consent_received_at = datetime.now(UTC)
    
    if request.consented:
        # Open a 30 second window for the admin
        otp_log.reveal_expires_at = datetime.now(UTC) + timedelta(seconds=30)
        
    await db.commit()
    return {"message": "Consent recorded"}

@router.get("/latest-summary/download")
async def get_latest_summary_url(db: AsyncSession = Depends(get_db), current_user: int = Depends(verify_password)): # verifying token via dependency in real app
    # For now, we'll assume the user ID is passed or extracted from token in a real scenario.
    # But since we don't have the `get_current_user` dependency fully set up in this snippet,
    # let's assume we pass patient_id as a query param or use the phone number flow.
    # Refactoring to use phone for consistency with other endpoints if token not available.
    pass

@router.get("/{patient_id}/latest-summary")
async def get_patient_latest_summary(patient_id: int, db: AsyncSession = Depends(get_db)):
    """Get presigned URL for the patient's latest discharge summary."""
    patient = await db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    if not patient.latest_summary_s3_key:
        raise HTTPException(status_code=404, detail="No summary available")
        
    url = await s3_service.get_presigned_url(patient.latest_summary_s3_key)
    return {"download_url": url, "file_name": f"Discharge_Summary_{patient.id}.pdf"}
