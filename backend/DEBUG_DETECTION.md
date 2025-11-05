# Debugging "No Products Detected" Issue

## Quick Fixes to Try

### 1. Lower the Confidence Threshold

The default confidence is 0.25 (25%). If your model isn't detecting products, try lowering it:

**Edit `backend/.env`:**
```env
YOLO_CONFIDENCE=0.1
```

This will make the model more sensitive and detect objects with lower confidence scores.

### 2. Check Server Logs

When you scan an image, check your backend terminal logs. You should see:
```
INFO: Starting YOLO detection...
INFO: Running YOLO detection with confidence=0.25, iou=0.45
INFO: Image shape: (720, 1280, 3)
INFO: YOLO found 5 boxes
INFO: Detection 0: class=product, confidence=0.87
INFO: YOLO detected 5 products
```

**If you see:**
- `YOLO model not loaded` → Model file is missing or path is wrong
- `YOLO found 0 boxes` → Model is running but not detecting anything (confidence too high?)
- No logs at all → Request isn't reaching the backend

### 3. Verify Model is Loaded

Check the health endpoint:
```powershell
curl http://localhost:8000/api/v1/health
```

Should return:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "gemini_configured": true
}
```

If `model_loaded: false`, your model isn't loading. Check:
- File exists at `backend/app/models/best.pt`
- File path in `.env` matches: `YOLO_MODEL_PATH=app/models/best.pt`

### 4. Test with Lower Confidence

**Temporarily modify `backend/.env`:**
```env
YOLO_CONFIDENCE=0.05
YOLO_IOU_THRESHOLD=0.45
```

Restart server and try again. Very low confidence (0.05 = 5%) will catch almost everything, but may include false positives.

### 5. Check Model Classes

Your YOLO model might be trained on different classes than expected. 

**Check what classes your model detects:**
- Look at your training data labels
- The model should output class names like "product", "bottle", "package", etc.

### 6. Verify Image is Being Sent

Check browser console (F12) when scanning:
- Look for network requests to `/api/v1/predict`
- Check if request succeeds (200 status)
- Check response - does it say "No products detected" or is there an error?

### 7. Test Model Directly

You can test if your model works by running this Python script:

```python
from ultralytics import YOLO
import cv2

# Load model
model = YOLO("app/models/best.pt")

# Load test image
image = cv2.imread("test_image.jpg")

# Run detection with low confidence
results = model.predict(image, conf=0.1, verbose=True)

# Print results
for result in results:
    print(f"Found {len(result.boxes)} detections")
    for box in result.boxes:
        cls = int(box.cls[0])
        conf = float(box.conf[0])
        print(f"Class: {model.names[cls]}, Confidence: {conf:.2f}")
```

## Common Issues

### Issue 1: Model Not Trained on Your Products
**Solution:** Train your model on product images, or use a pre-trained model that detects general objects.

### Issue 2: Confidence Too High
**Solution:** Lower `YOLO_CONFIDENCE` in `.env` to 0.1 or 0.05

### Issue 3: Wrong Image Format
**Solution:** The backend handles base64 images automatically, but ensure:
- Image is clear and well-lit
- Product is clearly visible
- No blur or distortion

### Issue 4: Model File Corrupted
**Solution:** Re-download or re-export your model file

## Step-by-Step Debugging

1. **Check model loads:**
   ```powershell
   curl http://localhost:8000/api/v1/health
   ```
   Should show `"model_loaded": true`

2. **Check logs when scanning:**
   - Open backend terminal
   - Scan an image
   - Look for YOLO detection logs

3. **Lower confidence:**
   - Edit `.env`: `YOLO_CONFIDENCE=0.1`
   - Restart server
   - Try again

4. **Test with known good image:**
   - Use a clear product image
   - Ensure product is centered and well-lit
   - Try different angles

5. **Verify model works:**
   - Test model directly with Python script (see above)
   - If model doesn't detect anything, it's a model training issue

## Still Not Working?

If after all this you still get "No products detected":

1. **Check if your model is actually detecting anything:**
   - Your model might need retraining
   - Classes might not match your products
   - Model might be too specialized

2. **Use a pre-trained model:**
   - Try YOLOv8n (nano) or YOLOv8s (small) pre-trained on COCO
   - These detect general objects (person, bottle, cup, etc.)

3. **Verify your training data:**
   - Ensure your model was trained on similar product images
   - Check class names match what you're scanning

## Need More Help?

Check the backend logs for specific error messages and share them for further debugging.

