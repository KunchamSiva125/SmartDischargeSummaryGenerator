import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import String, Integer, Enum, BigInteger, Date, DateTime, Boolean, ForeignKey, Text
import enum
from datetime import datetime

# URL from user's request
DATABASE_URL = "postgresql+asyncpg://postgres:Siva1250@fastapi-aws-database.cvweouuqyd4w.ap-south-2.rds.amazonaws.com:5432/postgres"

class Base(DeclarativeBase):
    pass

class UserRole(enum.Enum):
    DOCTOR = "doctor"
    ADMIN = "admin"
    STAFF = "staff"

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.DOCTOR)
    phone: Mapped[str] = mapped_column(String(50), nullable=True)
    specialization: Mapped[str] = mapped_column(String(255), nullable=True)

class Patient(Base):
    __tablename__ = "patients"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    patient_id_label: Mapped[str] = mapped_column(String(20), unique=True)
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    age: Mapped[int] = mapped_column(Integer)
    dob: Mapped[datetime] = mapped_column(Date)
    gender: Mapped[str] = mapped_column(String(20))
    contact_number: Mapped[str] = mapped_column(String(20))
    admission_date: Mapped[datetime] = mapped_column(Date)
    ward: Mapped[str] = mapped_column(String(50), nullable=True)
    diagnosis: Mapped[str] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="Admitted")
    doctor_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"), nullable=True)
    latest_summary_s3_key: Mapped[str] = mapped_column(String(500), nullable=True)

class Summary(Base):
    __tablename__ = "summaries"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    patient_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("patients.id"))
    doctor_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"))
    summary_text: Mapped[str] = mapped_column(Text)
    insights: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

class OTPLog(Base):
    __tablename__ = "otp_logs"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    phone_number: Mapped[str] = mapped_column(String(20))
    otp_code: Mapped[str] = mapped_column(String(6))
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    patient_consented: Mapped[bool] = mapped_column(Boolean, default=False)
    consent_received_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    reveal_expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)

async def main():
    print(f"Connecting to {DATABASE_URL}...", flush=True)
    engine = create_async_engine(DATABASE_URL)
    try:
        async with engine.begin() as conn:
            print("Creating all tables...", flush=True)
            await conn.run_sync(Base.metadata.create_all)
            print("SUCCESS: Tables created!", flush=True)
    except Exception as e:
        print(f"FAILED: {e}", flush=True)
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())
