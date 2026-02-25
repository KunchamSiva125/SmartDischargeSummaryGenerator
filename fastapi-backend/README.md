# MediConnect FastAPI Backend

Production-grade FastAPI backend for MediConnect, featuring Appwrite Auth, AWS Integration, AI Summaries, and Real-time WebSockets.

## Features
- **Appwrite Integration**: Authentication and user metadata.
- **AWS Services**:
  - **RDS (Postgres)**: Data persistence.
  - **S3**: Secure storage for discharge summaries (PDF).
  - **Secrets Manager**: Encrypted API keys (AI Service).
  - **SNS**: OTP delivery via SMS.
- **AI Service**: Automated discharge summaries and test extraction.
- **Secure OTP Flow**: Consensus-based Admin reveal flow for patient OTPs.
- **Real-time**: WebSocket manager for status updates.

## Setup & Deployment

### 1. Prerequisites
- Python 3.11+
- Docker & Docker Compose
- AWS CLI configured

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in the values:
```bash
cp .env.example .env
```
Ensure `SUMMARY_API_KEY` is set in AWS Secrets Manager or provided in `.env`.

### 3. Running Locally
```bash
docker-compose up --build
```
API will be available at `http://localhost:8000`.
Documentation: `http://localhost:8000/docs`.

### 4. Database Migrations
```bash
alembic revision --autogenerate -m "initial"
alembic upgrade head
```

## API Testing (Postman/Curl)

### Auth & OTP
```bash
# Send OTP
curl -X POST http://localhost:8000/api/v1/auth/otp/send -d '{"phone_number": "+1234567890"}'

# Verify OTP
curl -X POST http://localhost:8000/api/v1/auth/otp/verify -d '{"phone_number": "+1234567890", "otp": "123456"}'
```

### AI Summary
```bash
# Generate Summary
curl -X POST http://localhost:8000/api/v1/summary/generate -d '{"patient_id": 1}'
```

### Admin Reveal Flow
1. **Admin requests reveal**: `POST /api/v1/admin/otp/{id}/request-reveal`
2. **Patient consents**: `POST /api/v1/patient/consent/{id}`
3. **Admin views OTP**: `GET /api/v1/admin/otp/{id}/reveal`
