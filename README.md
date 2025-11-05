# Vision Sound Shop - AI-Powered Product Detection

A full-stack application for real-time product detection using AI-powered computer vision, OCR, and text-to-speech for accessibility.

## 🚀 Features

- **Real-time Product Detection**: YOLOv8-based object detection
- **OCR Integration**: Gemini Vision API for text extraction
- **Accessibility**: Text-to-speech audio descriptions
- **Voice Commands**: Hands-free navigation and control
- **Modern UI**: Beautiful, responsive design with glassmorphism
- **Full Integration**: Seamless frontend-backend communication

## 📁 Project Structure

```
vision-sound-shop/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── main.py       # FastAPI application
│   │   ├── config.py     # Configuration
│   │   ├── models/       # Pydantic schemas
│   │   ├── services/     # Business logic (YOLO, OCR, TTS)
│   │   ├── api/          # API routes
│   │   └── core/         # Core utilities
│   ├── storage/          # Generated files (audio, temp)
│   └── requirements.txt
├── src/                  # React frontend
│   ├── pages/
│   │   └── Camera.tsx    # Main camera interface
│   └── components/       # UI components
└── SETUP.md             # Detailed setup instructions
```

## 🛠️ Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))
- YOLOv8 model weights (`best.pt`)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY
# Place best.pt in app/models/best.pt
uvicorn app.main:app --reload
```

### 2. Frontend Setup

```bash
# From project root
npm install
# Create .env file with: VITE_API_URL=http://localhost:8000
npm run dev
```

### 3. Run Both Services

**Terminal 1 (Backend):**
```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```

Visit `http://localhost:8080` and start scanning!

## 📖 Detailed Setup

See [SETUP.md](./SETUP.md) for comprehensive setup instructions, troubleshooting, and deployment guides.

## 🔧 Technologies

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool
- **shadcn/ui** - Beautiful UI components
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Sonner** - Toast notifications

### Backend
- **FastAPI** - Modern Python web framework
- **YOLOv8** - Object detection
- **Google Gemini** - Vision API for OCR
- **gTTS** - Text-to-speech
- **Uvicorn** - ASGI server
- **Pydantic** - Data validation

## 🌐 API Endpoints

- `POST /api/v1/predict` - Main prediction endpoint
- `POST /api/v1/predict-multipart` - File upload endpoint
- `GET /api/v1/health` - Health check
- `GET /audio/{filename}` - Audio file serving

## 📝 Configuration

### Backend (.env)
```env
GEMINI_API_KEY=your_api_key_here
YOLO_MODEL_PATH=app/models/best.pt
YOLO_DEVICE=cpu
FRONTEND_ORIGIN=http://localhost:8080
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000
```

## 🐳 Docker Support

```bash
cd backend
docker-compose up --build
```

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest tests/

# Frontend tests (if configured)
npm test
```

## 📚 Documentation

- [Backend README](./backend/README.md) - Backend-specific documentation
- [SETUP.md](./SETUP.md) - Complete setup guide
- [Model README](./backend/app/models/README.md) - YOLO model information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT

## 🔗 Links

- **Lovable Project**: https://lovable.dev/projects/d8f6b00c-bba1-4786-be5b-636fef28ddc0
- **Google AI Studio**: https://makersuite.google.com/app/apikey

## ⚠️ Important Notes

1. **YOLO Model**: You need to train and provide your own `best.pt` model file
2. **Gemini API Key**: Required for OCR functionality
3. **Camera Access**: Browser will request camera permissions
4. **CORS**: Configure `FRONTEND_ORIGIN` in backend `.env` for production

## 🆘 Troubleshooting

See [SETUP.md](./SETUP.md) for detailed troubleshooting guide.

Common issues:
- Backend not connecting → Check `VITE_API_URL` in frontend `.env`
- Model not loading → Ensure `best.pt` exists in `backend/app/models/`
- Gemini errors → Verify API key and quota
- Camera issues → Grant browser permissions and use HTTPS in production

---

**Built with ❤️ using FastAPI and React**
