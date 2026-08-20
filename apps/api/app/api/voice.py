"""
Voice API endpoints for XYZ AI School Assistant.
Primary voice engine: Google Gemini TTS & Google Native Browser Speech.

Routes:
    POST /voice/transcribe      — STT (Google Browser SpeechRecognition primary)
    POST /voice/synthesize      — TTS (Gemini primary, Google Browser fallback)
    POST /voice/test-tts        — Development/diagnostic: test Gemini TTS independently
"""

import base64
import io
import wave
from typing import Optional
from pydantic import BaseModel
from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from app.core.config import settings

router = APIRouter(prefix="/voice")


# ─────────────────────────────────────────────
# Schemas
# ─────────────────────────────────────────────

class SynthesizePayload(BaseModel):
    text: str
    language: Optional[str] = "en-IN"
    voice: Optional[str] = None


class TestTTSPayload(BaseModel):
    text: str
    language: Optional[str] = "en-IN"


# ─────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────

def validate_wav_bytes(wav_bytes: bytes) -> bool:
    """Validate WAV header (RIFF at offset 0, WAVE at offset 8)."""
    if len(wav_bytes) < 44:
        return False
    if wav_bytes[:4] != b'RIFF':
        return False
    if wav_bytes[8:12] != b'WAVE':
        return False
    return True


def get_wav_duration_ms(wav_bytes: bytes) -> int:
    """Return duration of WAV file in milliseconds."""
    try:
        buf = io.BytesIO(wav_bytes)
        with wave.open(buf, 'rb') as wf:
            frames = wf.getnframes()
            rate = wf.getframerate()
            return int((frames / rate) * 1000)
    except Exception:
        return 0


def _build_audio_response(
    wav_bytes: bytes,
    provider: str,
    warning: Optional[str] = None
) -> dict:
    """Build canonical audio response."""
    duration_ms = get_wav_duration_ms(wav_bytes)
    b64 = base64.b64encode(wav_bytes).decode("utf-8")
    return {
        "success": True,
        "audio_base64": b64,
        "mime_type": "audio/wav",
        "sample_rate": 24000,
        "channels": 1,
        "duration_ms": duration_ms,
        "provider": provider,
        "voice_warning": warning,
    }


# ─────────────────────────────────────────────
# STT Endpoint
# ─────────────────────────────────────────────

@router.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str = Form("en-IN")
):
    """
    STT Endpoint.
    Uses Google Web Speech API on the frontend for instant, zero-latency transcription.
    """
    return {
        "transcript": "",
        "language": language,
        "confidence": 1.0,
        "provider": "browser",
        "voice_warning": "Using Google Browser Speech Recognition."
    }


# ─────────────────────────────────────────────
# TTS Endpoint
# ─────────────────────────────────────────────

@router.post("/synthesize")
def synthesize_speech(payload: SynthesizePayload):
    """
    Synthesize speech from text using Google Gemini TTS.
    If Gemini TTS is unavailable or rate-limited, falls back to Google Native Browser Speech.
    Never generates artificial noise or tone beeps.
    """
    if not payload.text or not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text is required for speech synthesis")

    lang = (payload.language or "en-IN").strip()
    text = payload.text.strip()

    # ── 1. Gemini TTS (Primary Cloud Voice) ─────────────────
    if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY not in ("", "your_gemini_api_key_here"):
        try:
            from app.voice.providers.gemini_tts_provider import GeminiTTSProvider
            tts = GeminiTTSProvider()
            wav_bytes, _ = tts.synthesize(text, lang, payload.voice)

            if validate_wav_bytes(wav_bytes):
                print(f"[TTS] provider=gemini lang={lang} wav_size={len(wav_bytes)}")
                return _build_audio_response(wav_bytes, "gemini")
        except Exception as e:
            print(f"[TTS] Gemini TTS notice: {e}. Switching to Google Browser TTS.")

    # ── 2. Clean Browser Speech Fallback (Zero Noise, Native Voice) ──
    print(f"[TTS] provider=browser lang={lang}")
    return {
        "success": True,
        "audio_base64": "",
        "mime_type": "audio/wav",
        "duration_ms": 0,
        "provider": "browser",
        "voice_warning": "Using Google Native Speech Synthesis."
    }


# ─────────────────────────────────────────────
# Diagnostic TTS Test Endpoint
# ─────────────────────────────────────────────

@router.post("/test-tts")
def test_tts(payload: TestTTSPayload):
    """
    Diagnostic endpoint for testing Gemini TTS.
    """
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")

    text = payload.text or "Hello, I am XYZ AI School Assistant."
    lang = payload.language or "en-IN"

    try:
        from app.voice.providers.gemini_tts_provider import GeminiTTSProvider
        tts = GeminiTTSProvider()
        wav_bytes, mime = tts.synthesize(text, lang)

        is_valid = validate_wav_bytes(wav_bytes)
        duration_ms = get_wav_duration_ms(wav_bytes)

        if not is_valid:
            return {
                "success": False,
                "error": "Generated audio failed WAV validation",
                "wav_size_bytes": len(wav_bytes)
            }

        return {
            **_build_audio_response(wav_bytes, "gemini"),
            "wav_size_bytes": len(wav_bytes),
            "is_valid_wav": is_valid,
            "text_sent": text[:100],
            "language": lang,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini TTS test: {str(e)}")
