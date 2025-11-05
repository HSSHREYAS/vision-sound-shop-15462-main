import google.generativeai as genai
from PIL import Image
import asyncio
import logging
from typing import Dict, List
import numpy as np
from app.config import get_settings

logger = logging.getLogger(__name__)

class OCRService:
    def __init__(self):
        self.settings = get_settings()
        if self.settings.GEMINI_API_KEY:
            try:
                genai.configure(api_key=self.settings.GEMINI_API_KEY)
                # Try the configured model first, fallback to alternatives if needed
                model_name = self.settings.GEMINI_MODEL
                try:
                    self.model = genai.GenerativeModel(model_name)
                    logger.info(f"Gemini API configured successfully with model: {model_name}")
                except Exception as model_error:
                    logger.warning(f"Failed to load {model_name}, trying alternatives: {model_error}")
                    # Try alternative model names (latest first)
                    alternatives = [
                        "gemini-2.0-flash-exp",
                        "gemini-1.5-flash-latest",
                        "gemini-1.5-pro-latest",
                        "gemini-1.5-flash",
                        "gemini-pro-vision"
                    ]
                    self.model = None
                    for alt_model in alternatives:
                        if alt_model != model_name:
                            try:
                                self.model = genai.GenerativeModel(alt_model)
                                logger.info(f"Successfully loaded alternative model: {alt_model}")
                                break
                            except:
                                continue
                    if self.model is None:
                        raise Exception(f"Could not load any Gemini model. Tried: {model_name}, {', '.join(alternatives)}")
            except Exception as e:
                logger.error(f"Failed to configure Gemini API: {e}")
                self.model = None
        else:
            logger.warning("GEMINI_API_KEY not set - OCR will return placeholder data")
            self.model = None
    
    async def extract_text_from_crop(self, crop: np.ndarray) -> Dict:
        """Extract product information using Gemini Vision"""
        if self.model is None:
            logger.warning("Gemini model not available - returning placeholder")
            return {
                'brand': 'Unknown',
                'product_name': 'Unknown Product',
                'quantity': '',
                'raw_text': 'OCR service not configured'
            }
            
        try:
            # Convert numpy array to PIL Image
            # Handle BGR to RGB conversion if needed
            if len(crop.shape) == 3 and crop.shape[2] == 3:
                # Assume BGR format from OpenCV, convert to RGB
                crop_rgb = crop[:, :, ::-1]
                pil_image = Image.fromarray(crop_rgb)
            else:
                pil_image = Image.fromarray(crop)
            
            prompt = """Analyze this product image and extract:
1. Brand name
2. Product name
3. Weight/quantity (e.g., 500ml, 250g)
4. Any other visible text

Return ONLY the text in this format:
Brand: <brand_name>
Product: <product_name>
Quantity: <quantity>
Other: <other_text>

If any field is not visible, write "Not visible"."""
            
            # Run in executor to avoid blocking
            loop = asyncio.get_event_loop()
            response = await loop.run_in_executor(
                None,
                lambda: self.model.generate_content([prompt, pil_image])
            )
            
            text = response.text.strip() if response.text else ""
            
            # Parse response
            parsed = self._parse_gemini_response(text)
            
            return parsed
            
        except Exception as e:
            logger.error(f"Gemini OCR failed: {e}")
            return {
                'brand': 'Unknown',
                'product_name': 'Unknown Product',
                'quantity': '',
                'raw_text': str(e)
            }
    
    def _parse_gemini_response(self, text: str) -> Dict:
        """Parse Gemini response into structured dict"""
        lines = text.split('\n')
        result = {
            'brand': 'Unknown',
            'product_name': 'Unknown Product',
            'quantity': '',
            'raw_text': text
        }
        
        for line in lines:
            if ':' in line:
                key, value = line.split(':', 1)
                key = key.strip().lower()
                value = value.strip()
                
                if 'brand' in key and value != "Not visible":
                    result['brand'] = value
                elif 'product' in key and value != "Not visible":
                    result['product_name'] = value
                elif 'quantity' in key and value != "Not visible":
                    result['quantity'] = value
        
        return result
    
    async def process_multiple_crops(self, detections: List[Dict]) -> List[Dict]:
        """Process all crops concurrently"""
        if not detections:
            return detections
            
        tasks = [
            self.extract_text_from_crop(det['crop']) 
            for det in detections
        ]
        
        # Limit concurrent requests
        semaphore = asyncio.Semaphore(self.settings.MAX_CONCURRENT_OCR)
        
        async def bounded_task(task):
            async with semaphore:
                return await task
        
        ocr_results = await asyncio.gather(*[bounded_task(t) for t in tasks])
        
        # Merge OCR results with detections
        for i, det in enumerate(detections):
            det.update(ocr_results[i])
            del det['crop']  # Remove crop to reduce payload size
        
        return detections

