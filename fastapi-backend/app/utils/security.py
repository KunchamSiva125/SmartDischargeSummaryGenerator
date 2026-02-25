import hashlib
from cryptography.fernet import Fernet
from app.core.config import settings
import base64

# Key for decrypting OTPs for the consensus flow
# In production, this should be in Secrets Manager
_ENCRYPTION_KEY = base64.urlsafe_b64encode(settings.SECRET_KEY.ljust(32)[:32].encode())
cipher_suite = Fernet(_ENCRYPTION_KEY)

def hash_otp(otp: str) -> str:
    """Hash OTP using SHA-256."""
    return hashlib.sha256(otp.encode()).hexdigest()

def encrypt_otp(otp: str) -> str:
    """Encrypt OTP for temporary storage (consensus flow)."""
    return cipher_suite.encrypt(otp.encode()).decode()

def decrypt_otp(encrypted_otp: str) -> str:
    """Decrypt OTP for admin reveal."""
    return cipher_suite.decrypt(encrypted_otp.encode()).decode()

def verify_otp_hash(otp: str, otp_hash: str) -> bool:
    """Verify if OTP matches the hash."""
    return hash_otp(otp) == otp_hash
