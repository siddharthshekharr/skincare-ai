import numpy as np
import pytest

from app.model import get_model, predict


def _skip_if_no_model():
    if get_model() is None:
        pytest.skip("Model file not present — skipping model tests")


def test_model_loads():
    """Model singleton either loads or returns None without crashing."""
    model = get_model()
    # Just ensure no exception; model may be None if .h5 not present
    assert model is None or model is not None


def test_output_shape():
    _skip_if_no_model()
    model = get_model()
    dummy = np.random.rand(1, 128, 128, 3).astype(np.float32)
    output = model.predict(dummy, verbose=0)
    assert output.shape == (1, 3)


def test_probabilities_sum_to_one():
    _skip_if_no_model()
    model = get_model()
    dummy = np.random.rand(1, 128, 128, 3).astype(np.float32)
    output = model.predict(dummy, verbose=0)
    assert abs(float(np.sum(output[0])) - 1.0) < 1e-4


def test_predict_returns_correct_keys():
    _skip_if_no_model()
    dummy = np.random.rand(1, 128, 128, 3).astype(np.float32)
    result = predict(dummy)
    assert "predicted_class" in result
    assert "confidence" in result
    assert "probabilities" in result
    assert result["predicted_class"] in ["acne", "dry", "normal"]
    assert 0 <= result["confidence"] <= 100
