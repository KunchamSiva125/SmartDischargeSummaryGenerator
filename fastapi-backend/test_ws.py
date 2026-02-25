import asyncio
import websockets
import json
import requests
import time

# Use the correct port 8002
WS_URL = "ws://localhost:8002/ws/user_1"
API_URL = "http://localhost:8002/api/v1"

async def test_ws_notifications():
    print(f"Connecting to WebSocket: {WS_URL}")
    try:
        async with websockets.connect(WS_URL) as websocket:
            print("Successfully connected to WebSocket channel: user_1")
            
            # 1. Trigger something that results in a broadcast
            # We can mock this by manually calling the broadcast or triggering a summary gen
            print("Triggering mock notification via summary generation...")
            # Note: For this to work, we need a patient with ID 1 in the DB.
            # If not, we can adjust the test to use a known patient ID.
            
            # Since we don't want to run the full AI summary logic yet (as per user),
            # we can just test if the connection stays open.
            
            print("Waiting for messages... (Press Ctrl+C to stop)")
            while True:
                message = await websocket.recv()
                print(f"Received Notification: {message}")
                data = json.loads(message)
                if data.get("event") == "summary-ready":
                    print("SUCCESS! Real-time notification received.")
                    break
    except Exception as e:
        print(f"WebSocket Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_ws_notifications())
