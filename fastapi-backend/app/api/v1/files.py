from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.s3_service import s3_service

router = APIRouter(prefix="/files", tags=["files"])

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    # current_user = Depends(get_current_user) # Optional: require auth
):
    """Upload a file to storage (Appwrite) and return the key/ID."""
    try:
        content = await file.read()
        file_id = await s3_service.upload_file(content, file.filename, file.content_type)
        return {"id": file_id, "key": file_id, "url": await s3_service.get_presigned_url(file_id)}
    except Exception as e:
        print(f"Upload failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")

@router.get("/download/{file_key}")
async def download_file_url(file_key: str):
    """Get a download/view URL for a file."""
    url = await s3_service.get_presigned_url(file_key)
    if not url:
        raise HTTPException(status_code=404, detail="File not found")
    return {"url": url}
