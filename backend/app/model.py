import io
import logging
from functools import lru_cache
from pathlib import Path
from typing import Dict, Optional

import numpy as np
from PIL import Image

from app.config import settings

logger = logging.getLogger(__name__)


class ModelNotLoadedError(Exception):
    pass


class CorruptImageError(Exception):
    pass


@lru_cache(maxsize=1)
def _load_model():
    """Load the Keras model once. Returns None if the file is missing."""
    import tensorflow as tf

    model_path = Path(settings.MODEL_PATH)
    if not model_path.exists():
        logger.warning("Model file not found at %s", model_path)
        return None
    try:
        model = tf.keras.models.load_model(str(model_path))
        logger.info("Model loaded from %s", model_path)
        return model
    except Exception as e:
        logger.error("Failed to load model: %s", e)
        return None


def get_model():
    return _load_model()


def is_model_loaded() -> bool:
    return _load_model() is not None


def preprocess_image(file_bytes: bytes, filename: str) -> np.ndarray:
    """
    Decode -> RGB -> resize 128x128 -> img_to_array -> /255 -> expand_dims(0).
    Matches the training preprocessing exactly.
    """
    try:
        if filename.lower().endswith((".heic", ".heif")):
            import pillow_heif

            heif_file = pillow_heif.read_heif(io.BytesIO(file_bytes))
            img = Image.frombytes(
                heif_file.mode,
                heif_file.size,
                heif_file.data,
                "raw",
                heif_file.mode,
                heif_file.stride,
            ).convert("RGB")
            img = img.resize((128, 128))
        else:
            img = Image.open(io.BytesIO(file_bytes)).convert("RGB")
            img = img.resize((128, 128))
    except Exception as e:
        raise CorruptImageError(f"Cannot decode image: {e}") from e

    from tensorflow.keras.preprocessing.image import img_to_array

    img_array = img_to_array(img) / 255.0
    return np.expand_dims(img_array, axis=0)


def predict(img_array: np.ndarray) -> Dict:
    """Run inference and return prediction dict."""
    model = get_model()
    if model is None:
        raise ModelNotLoadedError("Model is not loaded")

    predictions = model.predict(img_array, verbose=0)
    probs = predictions[0]
    idx = int(np.argmax(probs))

    return {
        "predicted_class": settings.CLASS_NAMES[idx],
        "confidence": round(float(probs[idx]) * 100, 2),
        "probabilities": {
            cls: round(float(p), 4)
            for cls, p in zip(settings.CLASS_NAMES, probs)
        },
    }
