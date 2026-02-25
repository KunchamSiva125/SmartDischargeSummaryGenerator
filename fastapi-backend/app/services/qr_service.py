from jose import jwt
import qrcode
import io
from app.core.config import settings
from datetime import datetime, timedelta, timezone
from typing import Dict, Any

class QRService:
    def __init__(self):
        self.secret = settings.SECRET_KEY
        self.algorithm = settings.ALGORITHM

    def generate_patient_token(self, patient_data: Dict[str, Any], expires_in_hours: int = 24) -> str:
        """Generate a JWT token for the patient QR code."""
        payload = {
            "patient_id": patient_data.get("patient_id"),
            "patient_label": patient_data.get("patient_id_label"),
            "exp": datetime.now(timezone.utc) + timedelta(hours=expires_in_hours),
            "iat": datetime.now(timezone.utc)
        }
        return jwt.encode(payload, self.secret, algorithm=self.algorithm)

    def generate_qr_code(self, data: str) -> bytes:
        """Generate a QR code image as bytes."""
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(data)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='PNG')
        return img_byte_arr.getvalue()

qr_service = QRService()
