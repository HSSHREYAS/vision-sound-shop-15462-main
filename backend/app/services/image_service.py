import cv2
import numpy as np
import base64
from PIL import Image
from io import BytesIO
from app.core.exceptions import ImageProcessingError

class ImageService:
    @staticmethod
    def decode_base64_image(base64_string: str) -> np.ndarray:
        """Convert base64 string to OpenCV image array"""
        try:
            # Remove data URI prefix if exists
            if "base64," in base64_string:
                base64_string = base64_string.split("base64,")[1]
            
            # Decode base64
            img_bytes = base64.b64decode(base64_string)
            
            # Convert to PIL Image
            pil_image = Image.open(BytesIO(img_bytes))
            
            # Convert to RGB (remove alpha if exists)
            if pil_image.mode == 'RGBA':
                pil_image = pil_image.convert('RGB')
            
            # Convert to numpy array (OpenCV format)
            img_array = np.array(pil_image)
            
            # Convert RGB to BGR for OpenCV
            img_bgr = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)
            
            return img_bgr
            
        except Exception as e:
            raise ImageProcessingError(f"Failed to decode image: {str(e)}")
    
    @staticmethod
    def resize_image(image: np.ndarray, max_dimension: int = 1280) -> np.ndarray:
        """Resize image while maintaining aspect ratio"""
        height, width = image.shape[:2]
        
        if max(height, width) <= max_dimension:
            return image
        
        if height > width:
            new_height = max_dimension
            new_width = int(width * (max_dimension / height))
        else:
            new_width = max_dimension
            new_height = int(height * (max_dimension / width))
        
        resized = cv2.resize(image, (new_width, new_height), 
                            interpolation=cv2.INTER_AREA)
        return resized
    
    @staticmethod
    def crop_detection(image: np.ndarray, bbox: dict) -> np.ndarray:
        """Crop image region based on bounding box"""
        x1, y1, x2, y2 = int(bbox['x1']), int(bbox['y1']), \
                         int(bbox['x2']), int(bbox['y2'])
        
        # Add padding (5%)
        padding = 0.05
        h, w = image.shape[:2]
        pad_x = int((x2 - x1) * padding)
        pad_y = int((y2 - y1) * padding)
        
        x1 = max(0, x1 - pad_x)
        y1 = max(0, y1 - pad_y)
        x2 = min(w, x2 + pad_x)
        y2 = min(h, y2 + pad_y)
        
        return image[y1:y2, x1:x2]

