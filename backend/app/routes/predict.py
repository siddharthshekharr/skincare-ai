import logging
import time

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.config import settings
from app.model import CorruptImageError, ModelNotLoadedError, predict, preprocess_image
from app.recommendations import PredictResponse, get_recommendation

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/api/predict", response_model=PredictResponse)
def predict_skin_type(image: UploadFile = File(...)):
    start = time.monotonic()
    filename = image.filename or "unknown"

    # 1. Validate extension
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in settings.allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail={
                "error": f"File type '.{ext}' not allowed. Accepted: {', '.join(sorted(settings.allowed_extensions))}",
                "code": "INVALID_FILE_TYPE",
            },
        )

    # 2. Read and validate size
    file_bytes = image.file.read()
    if len(file_bytes) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=413,
            detail={
                "error": f"File exceeds {settings.MAX_UPLOAD_MB}MB limit",
                "code": "FILE_TOO_LARGE",
            },
        )

    # 3. Preprocess image
    try:
        img_array = preprocess_image(file_bytes, filename)
    except CorruptImageError as e:
        raise HTTPException(
            status_code=422,
            detail={"error": str(e), "code": "CORRUPT_IMAGE"},
        )

    # 4. Run inference
    try:
        result = predict(img_array)
    except ModelNotLoadedError:
        raise HTTPException(
            status_code=503,
            detail={"error": "Model is not available", "code": "MODEL_NOT_LOADED"},
        )
    except Exception as e:
        logger.exception("Inference error")
        raise HTTPException(
            status_code=500,
            detail={"error": f"Prediction failed: {e}", "code": "INFERENCE_ERROR"},
        )

    # 5. Build response
    recommendation = get_recommendation(result["predicted_class"])
    duration_ms = round((time.monotonic() - start) * 1000, 1)

    logger.info(
        "Prediction: file=%s size=%d duration_ms=%.1f class=%s",
        filename,
        len(file_bytes),
        duration_ms,
        result["predicted_class"],
    )

    return PredictResponse(
        predicted_class=result["predicted_class"],
        confidence=result["confidence"],
        probabilities=result["probabilities"],
        recommendation=recommendation,
    )
