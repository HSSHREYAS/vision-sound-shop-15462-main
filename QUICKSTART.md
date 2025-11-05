# 🚀 Quick Start Guide

Get your Vision Sound Shop running in 5 minutes!

## Step 1: Backend Setup (2 minutes)

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Now edit .env and add your GEMINI_API_KEY (get it from https://makersuite.google.com/app/apikey)

# Place your YOLO model (optional for now)
# Copy your best.pt file to backend/app/models/best.pt
```

## Step 2: Frontend Setup (1 minute)

```powershell
# From project root
npm install

# Environment is already configured (VITE_API_URL=http://localhost:8000)
```

## Step 3: Run Everything (2 minutes)

**Open TWO terminals:**

### Terminal 1 - Backend:
```powershell
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```
✅ Backend running at http://localhost:8000

### Terminal 2 - Frontend:
```powershell
npm run dev
```
✅ Frontend running at http://localhost:8080

## Step 4: Test It!

1. Open http://localhost:8080 in your browser
2. Click on "Camera" or navigate to camera page
3. Grant camera permissions
4. Point camera at a product
5. Click the scan button or say "scan"
6. Watch the magic happen! 🎉

## What You Need

- ✅ Python 3.10+
- ✅ Node.js 18+
- ✅ Gemini API Key (free from Google)
- ⚠️ YOLO Model (optional - backend runs without it but won't detect products)

## Troubleshooting

**Backend won't start?**
- Check Python version: `python --version`
- Ensure virtual environment is activated
- Check if port 8000 is available

**Frontend won't connect?**
- Verify backend is running
- Check browser console for errors
- Ensure `VITE_API_URL=http://localhost:8000` in `.env`

**No detections?**
- YOLO model might not be loaded (check backend logs)
- Place `best.pt` in `backend/app/models/`
- Or use mock mode for testing

**Need help?**
- See [SETUP.md](./SETUP.md) for detailed instructions
- Check [README.md](./README.md) for full documentation

---

**Happy Scanning! 📸**

