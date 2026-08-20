import httpx
from typing import Optional, Tuple, Dict, Any
from app.voice.providers.base import SpeechToTextProvider, TextToSpeechProvider
from app.core.config import settings

SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text"
SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"

class SarvamSTTProvider(SpeechToTextProvider):
    def __init__(self):
        self.api_key = settings.SARVAM_API_KEY
        self.model = settings.SARVAM_STT_MODEL

    def transcribe_normalized(self, audio_bytes: bytes, language: Optional[str] = "en-IN") -> Dict[str, Any]:
        if not self.api_key:
            raise ValueError("Sarvam API key not configured")

        headers = {"api-subscription-key": self.api_key}
        files = {"file": ("audio.wav", audio_bytes, "audio/wav")}
        
        data: Dict[str, Any] = {
            "model": self.model,
            "with_timestamps": "false",
        }
        if language and language != "auto":
            data["language_code"] = language

        with httpx.Client(timeout=15.0) as client:
            response = client.post(SARVAM_STT_URL, headers=headers, files=files, data=data)
            if response.status_code == 200:
                res_data = response.json()
                transcript = res_data.get("transcript", "")
                detected_lang = res_data.get("language_code", language or "en-IN")
                confidence = res_data.get("confidence", 0.95)
                return {
                    "text": transcript,
                    "language": detected_lang,
                    "confidence": confidence,
                    "provider": "sarvam"
                }
            else:
                raise RuntimeError(f"Sarvam STT failed: {response.text}")

    def transcribe(self, audio_bytes: bytes, language: str = "en-IN") -> str:
        res = self.transcribe_normalized(audio_bytes, language)
        return res["text"]

class SarvamTTSProvider(TextToSpeechProvider):
    def __init__(self):
        self.api_key = settings.SARVAM_API_KEY
        self.model = settings.SARVAM_TTS_MODEL
        self.default_speaker = settings.SARVAM_TTS_SPEAKER

    def synthesize(self, text: str, language: str = "en-IN", voice: Optional[str] = None) -> Tuple[bytes, str]:
        if not self.api_key:
            raise ValueError("Sarvam API key not configured")

        headers = {"api-subscription-key": self.api_key, "Content-Type": "application/json"}
        payload = {
            "inputs": [text],
            "target_language_code": language,
            "speaker": voice or self.default_speaker,
            "pitch": 0,
            "pace": 1.0,
            "loudness": 1.5,
            "speech_sample_rate": 24000,
            "enable_preprocessing": True,
            "model": self.model
        }

        with httpx.Client(timeout=15.0) as client:
            response = client.post(SARVAM_TTS_URL, headers=headers, json=payload)
            if response.status_code == 200:
                audios = response.json().get("audios", [])
                if audios:
                    import base64
                    audio_data = base64.b64decode(audios[0])
                    return audio_data, "audio/wav"
                raise RuntimeError("Sarvam TTS returned empty audio list")
            else:
                raise RuntimeError(f"Sarvam TTS failed: {response.text}")
