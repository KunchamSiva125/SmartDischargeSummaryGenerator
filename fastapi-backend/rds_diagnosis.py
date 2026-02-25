import socket
import requests
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text

DATABASE_URL = "postgresql+asyncpg://postgres:Admin125@database-1.cvweouuqyd4w.ap-south-2.rds.amazonaws.com:5432/testpsql"

async def diagnose():
    print("--- RDS Connectivity Diagnosis ---")
    
    # 1. Get Public IP
    try:
        ip = requests.get('https://api.ipify.org').text
        print(f"Your Public IP: {ip}")
    except:
        print("Could not fetch public IP.")

    # 2. Test TCP connection to 5432
    print("\nTesting TCP port 5432 reachability...")
    host = "database-1.cvweouuqyd4w.ap-south-2.rds.amazonaws.com"
    port = 5432
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(5)
    try:
        s.connect((host, port))
        print(f"SUCCESS: Port {port} is OPEN on {host}")
        s.close()
    except Exception as e:
        print(f"FAILED: Port {port} is CLOSED or unreachable on {host}")
        print(f"Error: {e}")
        print("\nACTION REQUIRED: Please log in to AWS Console -> RDS -> Click on 'mediconnect-db' -> Connectivity & security -> Click on the 'VPC security groups' link -> Edit inbound rules -> Add rule -> PostgreSQL (5432) -> Source: My IP.")
        return

    # 3. Test SQLAlchemy connection
    print("\nTesting SQLAlchemy Async Connection...")
    engine = create_async_engine(DATABASE_URL, connect_args={"timeout": 5})
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
            print("SUCCESS: Full database connection established!")
    except Exception as e:
        print(f"FAILED: Connection string or credentials might be wrong.")
        print(f"Error: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(diagnose())
