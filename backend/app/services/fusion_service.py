from typing import List, Dict

class FusionService:
    @staticmethod
    def build_summary(detections: List[Dict]) -> str:
        """Create human-readable summary for TTS"""
        num_items = len(detections)
        
        if num_items == 0:
            return "No products detected in the image."
        
        summary_parts = [f"Detected {num_items} item{'s' if num_items > 1 else ''}."]
        
        for i, det in enumerate(detections, 1):
            brand = det.get('brand', 'Unknown')
            product = det.get('product_name', 'Unknown Product')
            quantity = det.get('quantity', '')
            
            item_text = f"Item {i}: {brand} {product}"
            if quantity:
                item_text += f" {quantity}"
            
            summary_parts.append(item_text + ".")
        
        return " ".join(summary_parts)
    
    @staticmethod
    def clean_detections(detections: List[Dict]) -> List[Dict]:
        """Remove duplicates and clean data"""
        import logging
        logger = logging.getLogger(__name__)
        
        logger.info(f"Cleaning {len(detections)} detections")
        
        # Remove low-confidence detections (lowered threshold to 0.1 to catch more detections)
        filtered = [d for d in detections if d.get('confidence', 0) > 0.1]
        
        logger.info(f"After confidence filter: {len(filtered)} detections")
        
        # Sort by confidence
        filtered.sort(key=lambda x: x.get('confidence', 0), reverse=True)
        
        return filtered

