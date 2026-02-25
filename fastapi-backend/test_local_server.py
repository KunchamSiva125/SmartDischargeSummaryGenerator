import httpx
import asyncio

async def test_local():
    print("Testing local backend at http://localhost:8000/api/v1/health...")
    try:
        async with httpx.AsyncClient() as client:
            # Add an Origin header to simulate a CORS request
            headers = {"Origin": "http://localhost:5173"}
            response = await client.get("http://localhost:8000/api/v1/health", headers=headers)
            print(f"Status Code: {response.status_code}")
            print("Headers:")
            for k, v in response.headers.items():
                print(f"  {k}: {v}")
            print(f"Body: {response.text}")
    except Exception as e:
        print(f"Failed to connect to local backend: {e}")

if __name__ == "__main__":
    asyncio.run(test_local())
