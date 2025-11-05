from gtts import gTTS
import os
import uuid
from pathlib import Path
import logging
from app.config import get_settings

logger = logging.getLogger(__name__)

class TTSService:
    def __init__(self):
        self.settings = get_settings()
        self.output_dir = Path(self.settings.AUDIO_OUTPUT_DIR)
        self.output_dir.mkdir(parents=True, exist_ok=True)
    
    async def generate_audio(self, text: str, language: str = "en") -> str | None:
        """Generate TTS audio file"""
        try:
            # Generate unique filename
            filename = f"{uuid.uuid4()}.mp3"
            filepath = self.output_dir / filename
            
            # Create TTS
            tts = gTTS(text=text, lang=language, slow=False)
            tts.save(str(filepath))
            
            logger.info(f"Generated audio: {filename}")
            
            # Return relative URL
            return f"/audio/{filename}"
            
        except Exception as e:
            logger.error(f"TTS generation failed: {e}")
            return None
    
    def cleanup_old_files(self, max_age_hours: int = 24):
        """Remove old audio files"""
        import time
        current_time = time.time()
        
        for file in self.output_dir.glob("*.mp3"):
            file_age = current_time - file.stat().st_mtime
            if file_age > (max_age_hours * 3600):
                file.unlink()
                logger.info(f"Deleted old audio: {file.name}")

