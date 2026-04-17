# Skincare AI

AI-powered skin type classification and personalized skincare routine recommender. Upload a photo of your skin and get an instant diagnosis (acne, dry, or normal) with product recommendations, morning/night routines, and do's/don'ts.

> **Disclaimer**: This is an educational project, not a medical diagnostic tool. Always consult a dermatologist for skin concerns.

## Architecture

```
                    +-------------------+
                    |   Browser (:3000) |
                    |   Next.js 14 App  |
                    |   + shadcn/ui     |
                    +--------+----------+
                             |
                    POST /api/predict
                    (multipart proxy)
                             |
                    +--------v----------+
                    |  FastAPI (:8000)  |
                    |                    |
                    |  model.py          |
                    |  (MobileNetV2)     |
                    |                    |
                    |  recommendations   |
                    |  .py (product DB)  |
                    +-------------------+
```

**Model**: MobileNetV2 (ImageNet, include_top=False) + GlobalAveragePooling2D + Dense(128, relu) + Dropout(0.3) + Dense(3, softmax). Input: 128x128 RGB, rescaled by 1/255.

**Classes**: `acne`, `dry`, `normal` (alphabetical, from `flow_from_directory`).

## Prerequisites

- Python 3.10+ (3.11 recommended)
- Node.js 18+ (20 recommended)
- TensorFlow 2.15+ (CPU build is fine)
- The trained model file `skin_type_model.h5`

## Local Setup

### 1. Install dependencies

```bash
cd skincare-app
make install
```

Or manually:

```bash
cd backend && pip install -r requirements.txt
cd ../frontend && npm install
```

### 2. Place the model

Copy your trained `skin_type_model.h5` into:

```
skincare-app/backend/models/skin_type_model.h5
```

This file is `.gitignore`d and must be placed manually.

### 3. Configure environment

```bash
cp .env.example backend/.env
```

Default values work for local development.

### 4. Run the app

**Terminal 1** (backend):
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

**Terminal 2** (frontend):
```bash
cd frontend
npm run dev
```

Visit http://localhost:3000

## API Reference

### `GET /health`

```bash
curl http://localhost:8000/health
```

Response:
```json
{
  "status": "ok",
  "model_loaded": true,
  "tf_version": "2.15.0",
  "uptime_s": 42.3
}
```

### `POST /api/predict`

```bash
curl -F "image=@photo.jpg" http://localhost:8000/api/predict
```

Response:
```json
{
  "predicted_class": "acne",
  "confidence": 87.4,
  "probabilities": {"acne": 0.874, "dry": 0.081, "normal": 0.045},
  "recommendation": {
    "description": "Acne-Prone Skin ...",
    "morning": [{"step": 1, "name": "Cleanser", "options": [...]}],
    "night": [...],
    "dos": ["Wash your face twice a day ..."],
    "donts": ["Do not pop or squeeze pimples ..."]
  }
}
```

**Supported formats**: JPG, JPEG, PNG, WebP, HEIC, HEIF (max 10MB).

**Error codes**: `INVALID_FILE_TYPE`, `FILE_TOO_LARGE`, `CORRUPT_IMAGE`, `MODEL_NOT_LOADED`, `INFERENCE_ERROR`.

## Testing

```bash
make test
```

Or individually:

```bash
# Backend (pytest)
cd backend && python -m pytest tests/ -v

# Frontend unit tests (vitest)
cd frontend && npm test

# Frontend e2e (playwright - requires running app)
cd frontend && npx playwright test
```

## Docker

```bash
# Build and run the full stack
docker compose up --build

# Access at http://localhost:3000
```

Make sure `backend/models/skin_type_model.h5` exists before building.

## Screenshots

*Add screenshots here after deployment.*

## Troubleshooting

### TensorFlow on Apple Silicon (M1/M2/M3)

```bash
pip install tensorflow-macos tensorflow-metal
```

If you encounter issues, use CPU-only:
```bash
pip install tensorflow
```

### HEIC support on Linux

Install the system library:
```bash
sudo apt-get install libheif-dev libde265-dev
pip install pillow-heif
```

### Model not loading

- Verify the file exists at `backend/models/skin_type_model.h5`
- Check `GET /health` to see `model_loaded` status
- Ensure TensorFlow version matches the training environment (2.15+)

### CORS errors

Set `FRONTEND_ORIGIN` in `backend/.env` to match your frontend URL.

## Limitations & Ethical Considerations

- **Not medical advice**: This tool is for educational purposes only. It should not be used as a substitute for professional dermatological consultation.
- **Dataset bias**: The model was trained on a limited dataset and may not generalize well across all skin tones, ages, or conditions.
- **Three-class limitation**: The model only classifies acne, dry, and normal skin. Other conditions (eczema, rosacea, etc.) are not detected.
- **No image storage**: Uploaded images are processed in memory and immediately discarded. No user data is stored.
- **Product recommendations**: Product suggestions are informational and not endorsements. Always patch-test new products.
