import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text

DATABASE_URL = "postgresql+asyncpg://postgres:Siva1250@fastapi-aws-database.cvweouuqyd4w.ap-south-2.rds.amazonaws.com:5432/postgres"

async def test_conn():
    engine = create_async_engine(DATABASE_URL)
    try:
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT 1"))
            print("Connection successful:", result.scalar() == 1)
    except Exception as e:
        print("Connection failed:", e)
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(test_conn())
