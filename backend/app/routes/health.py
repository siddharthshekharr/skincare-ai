import time

from fastapi import APIRouter

from app.model import is_model_loaded

router = APIRouter()
_start_time = time.monotonic()


@router.get("/health")
def health_check():
    import tensorflow as tf

    return {
        "status": "ok",
        "model_loaded": is_model_loaded(),
        "tf_version": tf.__version__,
        "uptime_s": round(time.monotonic() - _start_time, 2),
    }
