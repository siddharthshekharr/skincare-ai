from unittest.mock import patch

import numpy as np
import pytest

FIXTURES_DIR = "tests/fixtures"

MOCK_RESULT = {
    "predicted_class": "acne",
    "confidence": 95.5,
    "probabilities": {"acne": 0.955, "dry": 0.03, "normal": 0.015},
}


@pytest.mark.asyncio
async def test_successful_prediction(client):
    """Upload a valid image with mocked model -> 200 with prediction + recommendation."""
    with (
        patch("app.routes.predict.preprocess_image", return_value=np.zeros((1, 128, 128, 3))),
        patch("app.routes.predict.predict", return_value=MOCK_RESULT),
    ):
        with open(f"{FIXTURES_DIR}/sample_acne.jpg", "rb") as f:
            resp = await client.post(
                "/api/predict",
                files={"image": ("test.jpg", f, "image/jpeg")},
            )
    assert resp.status_code == 200
    body = resp.json()
    assert body["predicted_class"] == "acne"
    assert body["confidence"] == 95.5
    assert "recommendation" in body
    assert len(body["recommendation"]["morning"]) == 5
    assert len(body["recommendation"]["night"]) == 3
    assert len(body["recommendation"]["dos"]) == 5
    assert len(body["recommendation"]["donts"]) == 5
    # Verify product options
    for step in body["recommendation"]["morning"]:
        assert len(step["options"]) == 3
        for opt in step["options"]:
            assert "name" in opt
            assert "price" in opt


@pytest.mark.asyncio
async def test_rejected_extension(client):
    """Upload a .txt file -> 400 INVALID_FILE_TYPE."""
    with open(f"{FIXTURES_DIR}/bad_extension.txt", "rb") as f:
        resp = await client.post(
            "/api/predict",
            files={"image": ("test.txt", f, "text/plain")},
        )
    assert resp.status_code == 400
    assert resp.json()["detail"]["code"] == "INVALID_FILE_TYPE"


@pytest.mark.asyncio
async def test_oversized_file(client):
    """Upload > MAX_UPLOAD_MB -> 413 FILE_TOO_LARGE."""
    huge = b"\x00" * (11 * 1024 * 1024)
    resp = await client.post(
        "/api/predict",
        files={"image": ("big.jpg", huge, "image/jpeg")},
    )
    assert resp.status_code == 413
    assert resp.json()["detail"]["code"] == "FILE_TOO_LARGE"


@pytest.mark.asyncio
async def test_corrupt_image(client):
    """Upload corrupt bytes with .jpg extension -> 422 CORRUPT_IMAGE."""
    with open(f"{FIXTURES_DIR}/corrupt.jpg", "rb") as f:
        resp = await client.post(
            "/api/predict",
            files={"image": ("corrupt.jpg", f, "image/jpeg")},
        )
    assert resp.status_code == 422
    assert resp.json()["detail"]["code"] == "CORRUPT_IMAGE"


@pytest.mark.asyncio
async def test_missing_field(client):
    """POST with no 'image' field -> 422 (FastAPI validation)."""
    resp = await client.post("/api/predict")
    assert resp.status_code == 422
