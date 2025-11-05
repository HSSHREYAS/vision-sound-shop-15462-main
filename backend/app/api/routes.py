from fastapi import APIRouter, HTTPException, UploadFile, File
from app.models.schemas import PredictionRequest, PredictionResponse
from app.services.image_service import ImageService
from app.services.yolo_service import YOLOService
from app.services.ocr_service import OCRService
from app.services.fusion_service import FusionService
from app.services.tts_service import TTSService
import time
import logging
import base64

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize services (dependency injection)
image_service = ImageService()
yolo_service = YOLOService()
ocr_service = OCRService()
fusion_service = FusionService()
tts_service = TTSService()

@router.post("/predict", response_model=PredictionResponse)
async def predict_products(request: PredictionRequest):
    """Main prediction endpoint"""
    start_time = time.time()
    
    try:
        # 1. Decode image
        image = image_service.decode_base64_image(request.image)
        image = image_service.resize_image(image)
        
        # 2. Run YOLO detection
        logger.info("Starting YOLO detection...")
        detections = await yolo_service.detect_products(image)
        logger.info(f"YOLO returned {len(detections)} detections")
        
        if not detections:
            logger.warning("No products detected by YOLO")
            return PredictionResponse(
                success=True,
                detections=[],
                summary="No products detected.",
                audio_url=None,
                processing_time=time.time() - start_time,
                total_items=0
            )
        
        # 3. Run OCR on all crops (concurrent)
        logger.info(f"Running OCR on {len(detections)} detections...")
        detections = await ocr_service.process_multiple_crops(detections)
        
        # 4. Clean and fuse data
        logger.info(f"Cleaning {len(detections)} detections...")
        detections = fusion_service.clean_detections(detections)
        logger.info(f"After cleaning: {len(detections)} detections")
        summary = fusion_service.build_summary(detections)
        
        # 5. Generate TTS (if requested)
        audio_url = None
        if request.include_audio:
            audio_url = await tts_service.generate_audio(
                summary, 
                request.language
            )
        
        # 6. Build response
        processing_time = time.time() - start_time
        
        return PredictionResponse(
            success=True,
            detections=detections,
            summary=summary,
            audio_url=audio_url,
            processing_time=round(processing_time, 2),
            total_items=len(detections)
        )
        
    except Exception as e:
        logger.error(f"Prediction failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict-multipart")
async def predict_multipart(file: UploadFile = File(...)):
    """Alternative endpoint for direct file upload"""
    try:
        contents = await file.read()
        base64_image = base64.b64encode(contents).decode('utf-8')
        
        request = PredictionRequest(image=base64_image, include_audio=True)
        return await predict_products(request)
    except Exception as e:
        logger.error(f"Multipart prediction failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": yolo_service.model is not None,
        "gemini_configured": ocr_service.model is not None
    }

