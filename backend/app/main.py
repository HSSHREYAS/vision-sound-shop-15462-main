from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.routes import router
from app.config import get_settings
from app.core.logging_config import setup_logging
from app.core.middleware import TimingMiddleware
import logging
import os

# Setup logging
setup_logging()
logger = logging.getLogger(__name__)

# Load settings
settings = get_settings()

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="AI-powered product detection with OCR and TTS"
)

# CORS middleware
frontend_origin = os.getenv("FRONTEND_ORIGIN", "*")
allowed_origins = ["*"] if frontend_origin == "*" else [frontend_origin]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request timing middleware
app.add_middleware(TimingMiddleware)

# Mount static files for audio serving
audio_dir = os.path.join(os.getcwd(), "storage", "audio")
os.makedirs(audio_dir, exist_ok=True)
app.mount("/audio", StaticFiles(directory=audio_dir), name="audio")

# Include routers
app.include_router(router, prefix="/api/v1", tags=["predictions"])

@app.on_event("startup")
async def startup_event():
    logger.info(f"{settings.APP_NAME} v{settings.VERSION} starting...")
    logger.info(f"YOLO device: {settings.YOLO_DEVICE}")
    logger.info(f"Gemini model: {settings.GEMINI_MODEL}")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Application shutting down...")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )

