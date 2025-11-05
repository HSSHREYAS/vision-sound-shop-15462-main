@echo off
echo Starting FastAPI backend server...
echo.
echo Make sure you have:
echo 1. Activated virtual environment (venv\Scripts\activate)
echo 2. Installed dependencies (pip install -r requirements.txt)
echo 3. Configured .env file with GEMINI_API_KEY
echo.
echo Starting server on http://localhost:8000
echo Press CTRL+C to stop
echo.

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

