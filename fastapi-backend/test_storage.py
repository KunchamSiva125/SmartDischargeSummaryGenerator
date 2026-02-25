import asyncio
import os
import sys
from app.services.s3_service import s3_service

# Ensure we can import app modules
sys.path.append(os.getcwd())

async def test_storage():
    print("Testing Appwrite Storage Integration...")
    
    # 1. Create a dummy file
    file_name = "test_report.txt"
    file_content = b"This is a test medical report content."
    content_type = "text/plain"
    
    try:
        # 2. Upload
        print(f"Uploading {file_name}...")
        file_id = await s3_service.upload_file(file_content, file_name, content_type)
        print(f"Upload Success! File ID: {file_id}")
        
        # 3. Get URL
        url = await s3_service.get_presigned_url(file_id)
        print(f"File URL: {url}")
        
        print("\nStorage Test Completed Successfully.")
    except Exception as e:
        print(f"\nStorage Test Failed: {e}")

if __name__ == "__main__":
    if os.name == 'nt':
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(test_storage())
