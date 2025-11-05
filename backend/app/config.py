from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List

class Settings(BaseSettings):
    # API Configuration
    APP_NAME: str = "Product Detection API"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    FRONTEND_ORIGIN: str = "*"

    # YOLO Settings
    YOLO_MODEL_PATH: str = "app/models/best.pt"
    YOLO_CONFIDENCE: float = 0.15  # Lowered from 0.25 to catch more detections
    YOLO_IOU_THRESHOLD: float = 0.45
    YOLO_DEVICE: str = "cpu"  # or "cuda:0"

    # Gemini API
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash-exp"  # Latest Gemini Flash with vision support (will auto-fallback if not available)
    GEMINI_MAX_TOKENS: int = 1000
    GEMINI_TEMPERATURE: float = 0.1

    # TTS Configuration
    TTS_LANGUAGE: str = "en"
    TTS_SPEED: float = 1.0
    AUDIO_OUTPUT_DIR: str = "storage/audio"

    # Image Processing
    MAX_IMAGE_SIZE: int = 5 * 1024 * 1024  # 5MB
    ALLOWED_EXTENSIONS: List[str] = [".jpg", ".jpeg", ".png", ".webp"]
    IMAGE_RESIZE_MAX: int = 1280  # Max dimension

    # Performance
    MAX_CONCURRENT_OCR: int = 10
    REQUEST_TIMEOUT: int = 300  # seconds
    RATE_LIMIT_PER_MINUTE: int = 30

    # Storage (Optional)
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    USE_CLOUD_STORAGE: bool = False

    class Config:
        env_file = ".env"
        case_sensitive = True

@lru_cache()
def get_settings() -> Settings:
    return Settings()

