from sqlalchemy import String, BigInteger, Boolean, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func
from app.db.base import Base
from datetime import datetime

class OTPLog(Base):
    __tablename__ = "otp_logs"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    phone_number: Mapped[str] = mapped_column(String(50), index=True)
    otp_hash: Mapped[str] = mapped_column(String(255)) # SHA-256
    encrypted_otp: Mapped[str | None] = mapped_column(Text, nullable=True) # AES-256 encrypted for reveal
    
    expiry_at: Mapped[datetime] = mapped_column(DateTime)
    used: Mapped[bool] = mapped_column(Boolean, default=False)
    attempts: Mapped[int] = mapped_column(default=0)
    
    # Secure Reveal Flow
    reveal_requested: Mapped[bool] = mapped_column(Boolean, default=False)
    reveal_reason: Mapped[str | None] = mapped_column(String(500), nullable=True)
    patient_consented: Mapped[bool | None] = mapped_column(Boolean, nullable=True) # None=pending, True=Yes, False=No
    consent_received_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    reveal_expires_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True) # 30s window
    
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
