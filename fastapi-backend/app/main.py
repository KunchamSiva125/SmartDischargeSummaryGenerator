from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1 import auth, summary, patient, admin, vitals, medical_history, health_reports, files
from typing import List, Dict
import json
import logging
import os

# Setup logging
from app.utils.aws_logger import logger

logger.info("Smart Discharge App started successfully.")

from contextlib import asynccontextmanager

from app.db.base import engine, Base

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database tables...")
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize database tables: {e}")
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Global Exception Handler for better CORS support on errors
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global Error Handler caught: {exc}", exc_info=True)
    
    # Extract origin for CORS
    origin = request.headers.get("origin")
    
    response = JSONResponse(
        status_code=500,
        content={
            "message": "Internal Server Error", 
            "detail": str(exc),
            "hint": "Check RDS Connectivity, Security Groups, and Public Access settings in AWS."
        },
    )
    
    # Manually inject CORS headers to avoid "No Access-Control-Allow-Origin" error on crashes
    if origin:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Methods"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
        
    return response

# CORS Implementation
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=False, # Credentials must be False if using "*"
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# WebSocket Manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, channel: str):
        await websocket.accept()
        if channel not in self.active_connections:
            self.active_connections[channel] = []
        self.active_connections[channel].append(websocket)

    def disconnect(self, websocket: WebSocket, channel: str):
        if channel in self.active_connections:
            self.active_connections[channel].remove(websocket)

    async def broadcast(self, message: dict, channel: str):
        if channel in self.active_connections:
            for connection in self.active_connections[channel]:
                await connection.send_text(json.dumps(message))

manager = ConnectionManager()

@app.websocket("/ws/{channel}")
async def websocket_endpoint(websocket: WebSocket, channel: str):
    await manager.connect(websocket, channel)
    try:
        while True:
            # Keep alive and listen for client messages if needed
            data = await websocket.receive_text()
            # Handle client messages...
    except WebSocketDisconnect:
        manager.disconnect(websocket, channel)

# Include Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(summary.router, prefix=settings.API_V1_STR)
app.include_router(patient.router, prefix=settings.API_V1_STR)
# app.include_router(qr.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)
app.include_router(vitals.router, prefix=settings.API_V1_STR)
app.include_router(medical_history.router, prefix=settings.API_V1_STR)
app.include_router(health_reports.router, prefix=settings.API_V1_STR)
app.include_router(files.router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {"message": "MediConnect API is online", "status": "healthy"}

@app.get("/api/v1/health")
async def health_check():
    return {"status": "healthy"}

