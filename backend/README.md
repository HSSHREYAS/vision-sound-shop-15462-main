# Product Detection API

Production-grade FastAPI backend for real-time product detection with AI-powered OCR and accessibility features.

## Features

- 🎯 YOLOv8 product detection
- 📝 Gemini Vision API for OCR
- 🔊 Text-to-Speech audio generation
- ⚡ Async/await for optimal performance
- 🐳 Docker support
- 📊 Comprehensive logging
- 🧪 Test coverage

## Setup

### Prerequisites

- Python 3.10+
- YOLOv8 model weights (`best.pt`) - place in `app/models/best.pt`
- Gemini API key (get from [Google AI Studio](https://makersuite.google.com/app/apikey))

### Installation

1. **Clone and navigate to backend directory:**
```bash
cd backend
```

2. **Create virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Configure environment:**
```bash
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

5. **Place YOLO model:**
- Place your trained `best.pt` file in `app/models/best.pt`

6. **Create storage directories:**
```bash
mkdir -p storage/audio storage/temp
```

## Running

### Development

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### Docker

```bash
docker-compose up --build
```

### Production

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### POST `/api/v1/predict`

Main prediction endpoint. Accepts base64-encoded image.

**Request:**
```json
{
  "image": "data:image/jpeg;base64,...",
  "include_audio": true,
  "language": "en"
}
```

**Response:**
```json
{
  "success": true,
  "detections": [
    {
      "bbox": {"x1": 100, "y1": 100, "x2": 400, "y2": 400},
      "class": "product",
      "confidence": 0.94,
      "brand": "Amul",
      "product_name": "Milk Packet",
      "quantity": "500ml"
    }
  ],
  "summary": "Detected 1 item. Item 1: Amul Milk Packet 500ml.",
  "audio_url": "/audio/uuid.mp3",
  "processing_time": 2.34,
  "total_items": 1
}
```

### POST `/api/v1/predict-multipart`

Alternative endpoint for direct file upload.

### GET `/api/v1/health`

Health check endpoint.

## Testing

```bash
pytest tests/
```

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app entry point
│   ├── config.py            # Configuration
│   ├── models/              # Pydantic schemas
│   ├── services/            # Business logic
│   ├── api/                 # API routes
│   ├── core/                # Core utilities
│   └── utils/               # Helper functions
├── storage/                 # Generated files
├── tests/                   # Test files
└── requirements.txt
```

## Configuration

All configuration is done via environment variables in `.env`:

- `GEMINI_API_KEY`: Required for OCR functionality
- `YOLO_MODEL_PATH`: Path to YOLO weights
- `YOLO_DEVICE`: `cpu` or `cuda:0` for GPU
- `FRONTEND_ORIGIN`: CORS origin (default: `*`)

## Troubleshooting

### Model not loading
- Ensure `best.pt` exists at `app/models/best.pt`
- Check file permissions

### Gemini API errors
- Verify `GEMINI_API_KEY` is set correctly
- Check API quota/limits

### Audio not generating
- Ensure internet connection (gTTS requires internet)
- Check `storage/audio` directory permissions

## License

MIT

