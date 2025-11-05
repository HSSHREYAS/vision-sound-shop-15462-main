# YOLO Model Directory

Place your trained YOLOv8 model weights file here.

## Required File

- **`best.pt`** - Your trained YOLOv8 model weights

## How to Get the Model

1. Train your own YOLOv8 model on product images
2. Export the best weights as `best.pt`
3. Place it in this directory: `backend/app/models/best.pt`

## Model Requirements

- Format: YOLOv8 PyTorch format (.pt)
- Classes: Should match your product categories
- Input size: Model will automatically resize images to max 1280px

## Testing Without Model

If you don't have a model yet:
- The backend will still run
- Predictions will return empty results
- You can test other features (OCR, TTS) by modifying the code to bypass YOLO

## Note

The `.gitkeep` file ensures this directory is tracked in git, but you should add `*.pt` to `.gitignore` to avoid committing large model files.

