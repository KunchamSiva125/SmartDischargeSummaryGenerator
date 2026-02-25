from sqlalchemy import String, Enum, BigInteger, Column, Integer, Date, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
import enum
from datetime import date

class Gender(str, enum.Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"

class PatientStatus(str, enum.Enum):
    ADMITTED = "ADMITTED"
    READY_FOR_DISCHARGE = "READY_FOR_DISCHARGE"
    DISCHARGED = "DISCHARGED"

class Patient(Base):
    __tablename__ = "patients"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    patient_id_label: Mapped[str] = mapped_column(String(50), unique=True, index=True) # PID-001
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    age: Mapped[int] = mapped_column(Integer)
    dob: Mapped[date] = mapped_column(Date)
    gender: Mapped[Gender] = mapped_column(Enum(Gender))
    contact_number: Mapped[str] = mapped_column(String(50))
    service: Mapped[str | None] = mapped_column(String(255), nullable=True)
    ward: Mapped[str | None] = mapped_column(String(100), nullable=True)
    admission_date: Mapped[date] = mapped_column(Date)
    discharge_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    diagnosis: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    status: Mapped[PatientStatus] = mapped_column(Enum(PatientStatus), default=PatientStatus.ADMITTED)
    doctor_id: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("users.id"), nullable=True)
    latest_summary_s3_key: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Relationship to doctor (User model)
    doctor: Mapped["User"] = relationship("User")
    summaries: Mapped[list["Summary"]] = relationship("Summary", back_populates="patient")
    vitals: Mapped[list["PatientVital"]] = relationship("PatientVital", back_populates="patient")
    medical_history: Mapped[list["MedicalHistory"]] = relationship("MedicalHistory", back_populates="patient")
    health_reports: Mapped[list["HealthReport"]] = relationship("HealthReport", back_populates="patient")

from app.models.summary import Summary # Avoid circular import if handled elsewhere
