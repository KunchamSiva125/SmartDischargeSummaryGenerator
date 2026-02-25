from sqlalchemy import String, Float, Integer, DateTime, ForeignKey, BigInteger
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from datetime import datetime, timezone

class PatientVital(Base):
    __tablename__ = "patient_vitals"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    patient_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("patients.id"), index=True)
    
    # Vital measurements
    blood_sugar: Mapped[float | None] = mapped_column(Float, nullable=True)  # mg/dL
    heart_rate: Mapped[int | None] = mapped_column(Integer, nullable=True)  # BPM
    blood_pressure_systolic: Mapped[int | None] = mapped_column(Integer, nullable=True)  # mmHg
    blood_pressure_diastolic: Mapped[int | None] = mapped_column(Integer, nullable=True)  # mmHg
    hemoglobin: Mapped[float | None] = mapped_column(Float, nullable=True)  # g/dL
    temperature: Mapped[float | None] = mapped_column(Float, nullable=True)  # Celsius
    
    recorded_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    # Relationship
    patient: Mapped["Patient"] = relationship("Patient", back_populates="vitals")

from app.models.patient import Patient
