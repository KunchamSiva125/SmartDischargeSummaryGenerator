from sqlalchemy import String, BigInteger, ForeignKey, Text, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.db.base import Base
from datetime import datetime
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.patient import Patient

class Summary(Base):
    __tablename__ = "summaries"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey("patients.id"), index=True)
    doctor_id: Mapped[int | None] = mapped_column(BigInteger, index=True, nullable=True) # specialized doctor ID
    
    doctor_summary_json: Mapped[str | None] = mapped_column(Text, nullable=True) # Full structured data
    patient_summary_json: Mapped[str | None] = mapped_column(Text, nullable=True) # Simplified for patient
    translated_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    
    s3_key: Mapped[str | None] = mapped_column(String(500), nullable=True)
    approved: Mapped[bool] = mapped_column(Boolean, default=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    patient: Mapped["Patient"] = relationship("Patient", back_populates="summaries")
    medications: Mapped[list["Medication"]] = relationship("Medication", back_populates="summary")

class Medication(Base):
    __tablename__ = "medications"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    summary_id: Mapped[int] = mapped_column(ForeignKey("summaries.id"), index=True)
    
    name: Mapped[str] = mapped_column(String(255))
    dosage: Mapped[str] = mapped_column(String(100))
    frequency: Mapped[str] = mapped_column(String(100))
    duration: Mapped[str] = mapped_column(String(100))
    instructions: Mapped[str | None] = mapped_column(String(500), nullable=True)

    summary: Mapped["Summary"] = relationship("Summary", back_populates="medications")
