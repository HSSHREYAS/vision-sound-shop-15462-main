# Troubleshooting Guide

## Common Issues and Solutions

### 1. ModuleNotFoundError: No module named 'pydantic_settings'

**Solution:**
```powershell
# Make sure you're in the backend directory with venv activated
cd backend
venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Server Won't Start

**Check:**
- Virtual environment is activated: `venv\Scripts\activate`
- All dependencies installed: `pip install -r requirements.txt`
- Python version: `python --version` (should be 3.10+)

**Start manually:**
```powershell
uvicorn app.main:app --reload
```

### 3. YOLO Model Not Found

**Warning is OK!** The backend will run without a model, it just won't detect products.

**To fix:**
- Place your trained `best.pt` file in `backend/app/models/best.pt`
- The backend will automatically load it on startup

### 4. Gemini API Errors

**Check:**
- `GEMINI_API_KEY` is set in `.env` file
- API key is valid (get from https://makersuite.google.com/app/apikey)
- You have API quota remaining

**Test:**
```python
import google.generativeai as genai
genai.configure(api_key="your_key")
```

### 5. Port Already in Use

**Solution:**
```powershell
# Change port
uvicorn app.main:app --reload --port 8001

# Or find and kill process using port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### 6. CORS Errors in Frontend

**Check:**
- Backend `.env` has correct `FRONTEND_ORIGIN`
- Frontend `.env` has correct `VITE_API_URL`
- Both services are running

**Backend .env:**
```
FRONTEND_ORIGIN=http://localhost:8080
```

**Frontend .env:**
```
VITE_API_URL=http://localhost:8000
```

### 7. Import Errors

**Solution:**
```powershell
# Make sure you're in the backend directory
cd backend

# Verify virtual environment is activated
# You should see (venv) in your prompt

# Reinstall dependencies
pip install -r requirements.txt
```

### 8. Audio Not Generating

**Check:**
- Internet connection (gTTS requires internet)
- `storage/audio` directory exists and is writable
- Check backend logs for TTS errors

### 9. Camera Not Working in Browser

**Solutions:**
- Grant camera permissions in browser
- Use HTTPS in production (some browsers require it)
- Check browser console for errors
- Try different browser

### 10. Installation Takes Too Long

**This is normal!** The first installation downloads:
- PyTorch (large ML library)
- YOLOv8 dependencies
- Google API libraries

**Patience is key** - it may take 5-10 minutes on slower connections.

## Verification Steps

1. **Check Python:**
   ```powershell
   python --version  # Should be 3.10+
   ```

2. **Check Virtual Environment:**
   ```powershell
   # Should show (venv) in prompt
   venv\Scripts\activate
   ```

3. **Check Dependencies:**
   ```powershell
   pip list | findstr fastapi
   pip list | findstr pydantic
   ```

4. **Test Backend:**
   ```powershell
   # Start server
   uvicorn app.main:app --reload
   
   # In another terminal, test health endpoint
   curl http://localhost:8000/api/v1/health
   ```

5. **Check Logs:**
   - Backend logs show in terminal
   - Look for "Application startup complete"
   - Check for any ERROR messages

## Getting Help

If you're still stuck:

1. Check backend logs for specific error messages
2. Verify all steps in SETUP.md
3. Ensure Python 3.10+ is installed
4. Try reinstalling dependencies:
   ```powershell
   pip install --upgrade pip
   pip install -r requirements.txt --force-reinstall
   ```

## Quick Fixes

**Reset everything:**
```powershell
# Delete virtual environment
rmdir /s venv

# Create new one
python -m venv venv
venv\Scripts\activate

# Reinstall
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
```

