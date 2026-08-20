import io
import wave
import struct
import math
from typing import Optional, Tuple, Dict, Any
from app.voice.providers.base import SpeechToTextProvider, TextToSpeechProvider


class FallbackSTTProvider(SpeechToTextProvider):
    """
    Fallback STT: returns an empty transcript to signal the frontend
    should use Browser SpeechRecognition instead.
    Never returns a hardcoded query string.
    """
    def transcribe(self, audio_bytes: bytes, language: str = "en-IN") -> str:
        # Return empty string — frontend handles fallback via Browser SpeechRecognition
        return ""


class FallbackTTSProvider(TextToSpeechProvider):
    """
    Fallback TTS: generates a clean synthetic WAV tone for avatar lip-sync
    when no cloud TTS provider is available.
    """
    def synthesize(self, text: str, language: str = "en-IN", voice: Optional[str] = None) -> Tuple[bytes, str]:
        sample_rate = 22050
        duration_sec = max(1.0, min(len(text) * 0.06, 6.0))
        num_samples = int(sample_rate * duration_sec)

        buf = io.BytesIO()
        with wave.open(buf, 'wb') as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(sample_rate)

            samples = []
            for i in range(num_samples):
                t = float(i) / sample_rate
                freq = 220.0 + 30.0 * math.sin(2.0 * math.pi * 3.0 * t)
                val = int(8000.0 * math.sin(2.0 * math.pi * freq * t))
                samples.append(struct.pack('<h', val))

            wav_file.writeframes(b''.join(samples))

        return buf.getvalue(), "audio/wav"
