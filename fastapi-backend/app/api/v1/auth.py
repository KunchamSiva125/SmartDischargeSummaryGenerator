from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.base import get_db
from app.services.otp_service import otp_service
from app.models.user import User, UserRole
from app.core.security import create_access_token, verify_password, get_password_hash
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

class DoctorSignupRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    specialist: str # Required field

class OTPRequest(BaseModel):
    phone_number: str

class OTPVerifyRequest(BaseModel):
    phone_number: str
    otp: str

@router.post("/signup", status_code=201)
async def signup_doctor(request: DoctorSignupRequest, db: AsyncSession = Depends(get_db)):
    """Doctor registration using direct RDS storage."""
    # Check if user exists
    stmt = select(User).where(User.email == request.email)
    result = await db.execute(stmt)
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=request.name,
        email=request.email,
        password_hash=get_password_hash(request.password),
        phone=request.phone,
        specialization=request.specialist,
        role=UserRole.DOCTOR
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return {"message": "Doctor registered successfully", "id": new_user.id}

@router.post("/login")
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Handle login via direct email/password check in RDS.
    """
    # RDS Direct Login
    stmt = select(User).where(User.email == request.email)
    result = await db.execute(stmt)
    user = result.scalars().first()

    if not user or not user.password_hash or not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # 4. Generate Backend Access Token
    access_token = create_access_token(subject=user.email)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "role": user.role,
            "specialization": user.specialization
        }
    }

@router.post("/otp/send")
async def send_otp(request: OTPRequest, db: AsyncSession = Depends(get_db)):
    """Generate and send OTP via AWS SNS."""
    success = await otp_service.generate_and_send_otp(db, request.phone_number)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to send OTP")
    return {"message": "OTP sent successfully"}

@router.post("/otp/verify")
async def verify_otp(request: OTPVerifyRequest, db: AsyncSession = Depends(get_db)):
    """Verify OTP and return success."""
    valid = await otp_service.validate_otp(db, request.phone_number, request.otp)
    if not valid:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    # Here you would typically create an Appwrite session or an internal JWT
    return {"message": "OTP verified", "token": "mock-internal-patient-token"}
