#!/bin/bash

echo "Installing backend dependencies..."
echo ""

echo "Upgrading pip, setuptools, and wheel..."
python -m pip install --upgrade pip setuptools wheel
echo ""

echo "Installing requirements..."
pip install -r requirements.txt
echo ""

echo "Installation complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env"
echo "2. Edit .env and add your GEMINI_API_KEY"
echo "3. Place your YOLO model (best.pt) in app/models/"
echo "4. Run: uvicorn app.main:app --reload"

