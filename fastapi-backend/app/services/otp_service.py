import random
import boto3
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.models.otp import OTPLog
from app.utils.security import hash_otp, encrypt_otp
from typing import Optional

class OTPService:
    def __init__(self):
        self.sns = boto3.client("sns", region_name=settings.AWS_REGION)

    async def generate_and_send_otp(self, db: AsyncSession, phone_number: str) -> bool:
        """Generate, store (hashed/encrypted), and send 6-digit OTP."""
        otp = str(random.randint(100000, 999999))
        otp_hash = hash_otp(otp)
        encrypted_otp = encrypt_otp(otp) # For consented reveal
        
        expiry = datetime.now(timezone.utc) + timedelta(minutes=5)
        
        otp_log = OTPLog(
            phone_number=phone_number,
            otp_hash=otp_hash,
            encrypted_otp=encrypted_otp,
            expiry_at=expiry
        )
        db.add(otp_log)
        await db.flush()
        
        try:
            self.sns.publish(
                PhoneNumber=phone_number,
                Message=f"Your MediConnect login code is: {otp}. Valid for 5 minutes."
            )
            return True
        except Exception as e:
            print(f"SNS Error: {e}")
            return False

    async def validate_otp(self, db: AsyncSession, phone_number: str, otp: str) -> bool:
        """Verify OTP hash, check expiry and usage."""
        stmt = select(OTPLog).where(
            OTPLog.phone_number == phone_number,
            OTPLog.used == False,
            OTPLog.expiry_at > datetime.now(timezone.utc)
        ).order_by(OTPLog.created_at.desc())
        
        result = await db.execute(stmt)
        otp_log = result.scalars().first()
        
        if not otp_log:
            return False
            
        if otp_log.attempts >= 5:
            return False
            
        if hash_otp(otp) == otp_log.otp_hash:
            otp_log.used = True
            await db.commit()
            return True
        else:
            otp_log.attempts += 1
            await db.commit()
            return False

otp_service = OTPService()
