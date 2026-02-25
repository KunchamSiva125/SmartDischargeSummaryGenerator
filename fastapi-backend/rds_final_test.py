import socket
import httpx
import asyncio

async def diagnostic():
    print("--- Diagnostic Start ---")
    
    # Check Public IP
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("https://checkip.amazonaws.com")
            public_ip = response.text.strip()
            print(f"Current Public IP: {public_ip}")
    except Exception as e:
        print(f"Failed to get Public IP: {e}")

    # Check RDS Resolution
    host = "database-1.cvweouuqyd4w.ap-south-2.rds.amazonaws.com"
    try:
        ip = socket.gethostbyname(host)
        print(f"Resolved {host} to {ip}")
    except Exception as e:
        print(f"Failed to resolve {host}: {e}")

    # Check TCP Connection
    print(f"Attempting TCP connection to {host}:5432...")
    try:
        reader, writer = await asyncio.wait_for(
            asyncio.open_connection(host, 5432),
            timeout=5.0
        )
        print("SUCCESS: Connection established!")
        writer.close()
        await writer.wait_closed()
    except asyncio.TimeoutError:
        print("ERROR: Connection timed out.")
    except Exception as e:
        print(f"ERROR: {e}")
        
    print("--- Diagnostic End ---")

if __name__ == "__main__":
    asyncio.run(diagnostic())
