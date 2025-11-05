from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
from datetime import datetime
import base64

class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float

class Detection(BaseModel):
    bbox: BoundingBox
    class_name: str = Field(..., alias="class")
    confidence: float = Field(ge=0.0, le=1.0)
    ocr_text: Optional[str] = None
    brand: Optional[str] = None
    product_name: Optional[str] = None
    quantity: Optional[str] = None

    class Config:
        populate_by_name = True

class PredictionRequest(BaseModel):
    image: str  # base64 encoded
    include_audio: bool = True
    language: str = "en"

    @field_validator("image")
    @classmethod
    def validate_base64(cls, v: str) -> str:
        try:
            # Remove data URI prefix if exists
            if "base64," in v:
                payload = v.split("base64,")[1]
            else:
                payload = v
            base64.b64decode(payload, validate=True)
            return v
        except Exception:
            raise ValueError("Invalid base64 image")

class PredictionResponse(BaseModel):
    success: bool
    detections: List[Detection]
    summary: str
    audio_url: Optional[str] = None
    processing_time: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    total_items: int

