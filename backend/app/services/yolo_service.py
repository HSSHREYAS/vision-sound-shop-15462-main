from ultralytics import YOLO
from typing import List, Dict
import numpy as np
from app.config import get_settings
import logging

logger = logging.getLogger(__name__)

class YOLOService:
    def __init__(self):
        self.settings = get_settings()
        self.model = None
        self._load_model()
    
    def _load_model(self):
        """Load YOLO model (singleton pattern)"""
        try:
            self.model = YOLO(self.settings.YOLO_MODEL_PATH)
            self.model.to(self.settings.YOLO_DEVICE)
            logger.info(f"YOLO model loaded on {self.settings.YOLO_DEVICE}")
        except Exception as e:
            logger.error(f"Failed to load YOLO model: {e}")
            # Continue without model for testing - will fail gracefully on predict
            logger.warning("Continuing without YOLO model - predictions will fail until model is available")
    
    async def detect_products(self, image: np.ndarray) -> List[Dict]:
        """Run YOLO inference on image"""
        if self.model is None:
            logger.warning("YOLO model not loaded - returning empty detections")
            return []
            
        try:
            logger.info(f"Running YOLO detection with confidence={self.settings.YOLO_CONFIDENCE}, iou={self.settings.YOLO_IOU_THRESHOLD}")
            logger.info(f"Image shape: {image.shape}")
            
            results = self.model.predict(
                image,
                conf=self.settings.YOLO_CONFIDENCE,
                iou=self.settings.YOLO_IOU_THRESHOLD,
                verbose=False
            )
            
            detections = []
            
            for result in results:
                boxes = result.boxes
                logger.info(f"YOLO found {len(boxes)} boxes")
                
                for i, box in enumerate(boxes):
                    # Extract coordinates
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    
                    # Get class and confidence
                    cls_id = int(box.cls[0].item())
                    confidence = float(box.conf[0].item())
                    class_name = self.model.names[cls_id]
                    
                    logger.info(f"Detection {i}: class={class_name}, confidence={confidence:.2f}")
                    
                    # Crop the detection region
                    crop = image[int(y1):int(y2), int(x1):int(x2)]
                    
                    detections.append({
                        'bbox': {
                            'x1': float(x1),
                            'y1': float(y1),
                            'x2': float(x2),
                            'y2': float(y2)
                        },
                        'class': class_name,
                        'confidence': confidence,
                        'crop': crop,
                        'detection_id': f"det_{i}"
                    })
            
            logger.info(f"YOLO detected {len(detections)} products")
            return detections
            
        except Exception as e:
            logger.error(f"YOLO detection failed: {e}", exc_info=True)
            raise

