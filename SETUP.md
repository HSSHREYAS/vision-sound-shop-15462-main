# Complete Setup Guide

This guide will help you set up and run the fully integrated Vision-Sound Shop application with backend and frontend.

## Prerequisites

- Python 3.10 or higher
- Node.js 18+ and npm/yarn
- Gemini API key (get from [Google AI Studio](https://makersuite.google.com/app/apikey))
- YOLOv8 model weights file (`best.pt`) - place in `backend/app/models/best.pt`

## Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Create virtual environment (Windows)
```powershell
python -m venv venv
venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment
```bash
# Copy .env.example to .env
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### 5. Place YOLO model
- Place your trained `best.pt` file in `backend/app/models/best.pt`
- If you don't have a model yet, the backend will still run but predictions will return empty results

### 6. Create storage directories (if not already created)
```bash
# Directories should already exist, but ensure they do:
mkdir storage\audio storage\temp
```

### 7. Run the backend
```bash
uvicorn app.main:app --reload
```

The backend will be available at `http://localhost:8000`

**Test the backend:**
```bash
curl http://localhost:8000/api/v1/health
```

## Frontend Setup

### 1. Navigate to project root
```bash
cd ..  # If you were in backend directory
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
- The `.env` file should already exist with `VITE_API_URL=http://localhost:8000`
- If not, create it:
```bash
echo VITE_API_URL=http://localhost:8000 > .env
```

### 4. Run the frontend
```bash
npm run dev
```

The frontend will be available at `http://localhost:8080` (or check the terminal output)

## Running Both Services

### Option 1: Two Terminals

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

### Option 2: Docker (Backend only)

```bash
cd backend
docker-compose up --build
```

## Testing the Integration

1. Open `http://localhost:8080` in your browser
2. Navigate to the Camera page
3. Grant camera permissions
4. Point camera at a product
5. Click the scan button or say "scan"
6. The backend will:
   - Detect products using YOLO
   - Extract text using Gemini OCR
   - Generate audio description
   - Return results with bounding boxes

## Troubleshooting

### Backend Issues

**"YOLO model not loaded"**
- Ensure `best.pt` exists at `backend/app/models/best.pt`
- Check file permissions

**"Gemini API errors"**
- Verify `GEMINI_API_KEY` in `.env` is correct
- Check API quota/limits at Google AI Studio

**"Import errors"**
- Ensure virtual environment is activated
- Run `pip install -r requirements.txt` again

**"Port 8000 already in use"**
- Change port in `uvicorn app.main:app --reload --port 8001`
- Update `VITE_API_URL` in frontend `.env` accordingly

### Frontend Issues

**"Cannot connect to backend"**
- Verify backend is running on `http://localhost:8000`
- Check `VITE_API_URL` in `.env` matches backend URL
- Check browser console for CORS errors

**"Audio not playing"**
- Check browser console for errors
- Ensure backend audio endpoint is accessible
- Verify `storage/audio` directory exists and is writable

**"Camera not working"**
- Grant camera permissions in browser
- Check browser console for media device errors
- Try HTTPS (some browsers require HTTPS for camera)

## Production Deployment

### Backend
1. Set `DEBUG=false` in `.env`
2. Set `FRONTEND_ORIGIN` to your frontend domain
3. Use production WSGI server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
   ```

### Frontend
1. Build for production:
   ```bash
   npm run build
   ```
2. Serve the `dist` folder with a static file server

## API Endpoints

- `POST /api/v1/predict` - Main prediction endpoint
- `POST /api/v1/predict-multipart` - File upload endpoint
- `GET /api/v1/health` - Health check
- `GET /audio/{filename}` - Audio file serving

## Project Structure

```
vision-sound-shop/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── models/
│   │   ├── services/
│   │   ├── api/
│   │   └── core/
│   ├── storage/
│   └── requirements.txt
├── src/                  # React frontend
│   ├── pages/
│   │   └── Camera.tsx    # Integrated with backend
│   └── ...
└── .env                  # Frontend environment
```

## Next Steps

1. Train your YOLO model on product images
2. Place `best.pt` in `backend/app/models/`
3. Get Gemini API key and add to `backend/.env`
4. Start both services
5. Test the complete flow!

## Support

If you encounter issues:
1. Check logs in both backend and frontend terminals
2. Verify environment variables are set correctly
3. Ensure all dependencies are installed
4. Check browser console for frontend errors

