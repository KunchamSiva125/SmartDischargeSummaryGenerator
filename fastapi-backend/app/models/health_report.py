from sqlalchemy import String, DateTime, ForeignKey, BigInteger, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from datetime import datetime, timezone
import enum

class ReportStatus(str, enum.Enum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"
    REVIEWED = "REVIEWED"

class HealthReport(Base):
    __tablename__ = "health_reports"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, index=True)
    patient_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("patients.id"), index=True)
    
    title: Mapped[str] = mapped_column(String(500))
    file_type: Mapped[str] = mapped_column(String(50))  # pdf, docx, png, etc.
    file_size: Mapped[str] = mapped_column(String(50))  # e.g., "2.5 MB"
    file_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)  # S3 URL or local path
    
    upload_date: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    status: Mapped[ReportStatus] = mapped_column(Enum(ReportStatus), default=ReportStatus.PENDING)
    
    # Relationship
    patient: Mapped["Patient"] = relationship("Patient", back_populates="health_reports")

from app.models.patient import Patient
