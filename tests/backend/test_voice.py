import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../apps/api")))

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_tts_synthesize_returns_valid_response():
    """TTS endpoint must return a valid response schema."""
    response = client.post(
        "/api/v1/voice/synthesize",
        json={"text": "Hello, your attendance is 91 percent.", "language": "en-IN"}
    )
    assert response.status_code == 200
    data = response.json()

    assert "audio_base64" in data
    assert "mime_type" in data
    assert data["mime_type"] == "audio/wav"
    assert "provider" in data
    assert data["provider"] in ["gemini", "browser"]


def test_stt_transcribe_returns_schema():
    """STT endpoint schema validation."""
    dummy_wav = b"RIFF\x24\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x44\xac\x00\x00\x88\x58\x01\x00\x02\x00\x10\x00data\x00\x00\x00\x00"
    response = client.post(
        "/api/v1/voice/transcribe",
        data={"language": "en-IN"},
        files={"file": ("test.wav", dummy_wav, "audio/wav")}
    )
    assert response.status_code == 200
    data = response.json()

    assert "transcript" in data
    assert "provider" in data
    assert data["provider"] in ["browser", "google-browser-stt"]


def test_tts_test_endpoint_exists():
    """Diagnostic /test-tts endpoint reachability."""
    response = client.post(
        "/api/v1/voice/test-tts",
        json={"text": "Hello, I am XYZ AI.", "language": "en-IN"}
    )
    assert response.status_code in [200, 429, 500, 503]
