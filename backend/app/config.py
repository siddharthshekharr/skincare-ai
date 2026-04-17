from pathlib import Path
from typing import List, Set

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    MODEL_PATH: str = "models/skin_type_model.h5"
    FRONTEND_ORIGIN: str = "http://localhost:3000"
    MAX_UPLOAD_MB: int = 10
    CLASS_NAMES: List[str] = ["acne", "dry", "normal"]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}

    @property
    def max_upload_bytes(self) -> int:
        return self.MAX_UPLOAD_MB * 1024 * 1024

    @property
    def allowed_extensions(self) -> Set[str]:
        return {"jpg", "jpeg", "png", "webp", "heic", "heif"}


settings = Settings()
