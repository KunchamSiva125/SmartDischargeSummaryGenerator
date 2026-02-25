import asyncio
from app.db.base import engine, Base
from app.models.patient import Patient
from app.models.summary import Summary
from app.models.otp import OTPLog
from app.models.user import User

async def init_db():
    print("Creating tables in RDS...")
    try:
        async with engine.begin() as conn:
            # This will create tables if they don't exist
            await conn.run_sync(Base.metadata.create_all)
        print("Tables created successfully!")
    except Exception as e:
        print("Failed to create tables:", e)
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(init_db())
