"""
GeminiTTSProvider — uses the dedicated Gemini TTS API (gemini-2.5-flash-preview-tts or newer).

Gemini TTS returns raw Linear PCM audio (s16le, 24000 Hz, mono).
We wrap it in a RIFF/WAV container before returning to the frontend.

Architecture:
    Gemini TTS API
        ↓
    raw PCM bytes  (s16le, 24000 Hz, 1 channel)
        ↓
    pcm_to_wav()
        ↓
    valid WAV bytes  (RIFF header + data)
        ↓
    base64
        ↓
    JSON response to frontend
"""

import io
import wave
import base64
import struct
import re
from typing import Optional, Tuple
from app.voice.providers.base import TextToSpeechProvider
from app.core.config import settings


def pcm_to_wav(
    pcm_bytes: bytes,
    sample_rate: int = 24000,
    channels: int = 1,
    sample_width: int = 2,  # 16-bit = 2 bytes
) -> bytes:
    """Wrap raw PCM bytes in a valid RIFF/WAV container."""
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(sample_width)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm_bytes)
    return buf.getvalue()


def sanitize_for_tts(text: str) -> str:
    """
    Strip raw JSON, IDs, markdown, and code from text before speaking.
    Convert percentage numbers to speech-friendly form.
    """
    # Remove JSON-like blocks
    text = re.sub(r'\{[^{}]*\}', '', text)
    # Remove markdown bold/italic markers
    text = re.sub(r'[*_`#]', '', text)
    # Remove raw Python dict-like entries
    text = re.sub(r'"[a-z_]+":\s*["\d\w\.]+,?', '', text)
    # Convert "91.0%" → "91 percent"
    text = re.sub(r'(\d+(?:\.\d+)?)\s*%', r'\1 percent', text)
    # Remove IDs like std_rahul, cls_10a
    text = re.sub(r'\b[a-z]+_[a-z0-9]+\b', '', text)
    # Collapse whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text or "I could not generate a voice response."


class GeminiTTSProvider(TextToSpeechProvider):
    """
    Calls the Gemini TTS model (gemini-2.5-flash-preview-tts) to synthesize speech.
    Wraps the returned raw PCM in a WAV container before returning.
    """

    SAMPLE_RATE = 24000
    CHANNELS = 1
    SAMPLE_WIDTH = 2  # 16-bit PCM

    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model = settings.GEMINI_TTS_MODEL
        self.voice = settings.GEMINI_TTS_VOICE

    def synthesize(
        self, text: str, language: str = "en-IN", voice: Optional[str] = None
    ) -> Tuple[bytes, str]:
        """
        Returns (wav_bytes, "audio/wav").
        Raises RuntimeError if synthesis fails.
        """
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY not configured for TTS")

        clean_text = sanitize_for_tts(text)
        selected_voice = voice or self.voice

        try:
            from google import genai
            from google.genai import types as gtypes

            client = genai.Client(api_key=self.api_key)

            tts_prompt = (
                f"Speak the following school assistant response naturally. "
                f"Use a warm, clear, patient and professional school-assistant voice. "
                f"Speak in the same language as the text. "
                f"Do not mention system information or read IDs.\n\n"
                f"Text to speak:\n{clean_text}"
            )

            print(f"[TTS] Gemini TTS request model={self.model} voice={selected_voice} lang={language} text_len={len(clean_text)}")

            response = client.models.generate_content(
                model=self.model,
                contents=tts_prompt,
                config=gtypes.GenerateContentConfig(
                    response_modalities=["AUDIO"],
                    speech_config=gtypes.SpeechConfig(
                        voice_config=gtypes.VoiceConfig(
                            prebuilt_voice_config=gtypes.PrebuiltVoiceConfig(
                                voice_name=selected_voice
                            )
                        )
                    ),
                ),
            )

            # Extract audio from response
            for part in response.candidates[0].content.parts:
                if part.inline_data and part.inline_data.mime_type.startswith("audio/"):
                    raw_audio = part.inline_data.data

                    # Determine if response is already WAV or raw PCM
                    if isinstance(raw_audio, str):
                        # base64-encoded
                        audio_bytes = base64.b64decode(raw_audio)
                    else:
                        audio_bytes = raw_audio

                    mime = part.inline_data.mime_type
                    print(f"[TTS] Gemini returned mime={mime} bytes={len(audio_bytes)}")

                    # If Gemini returns L16/PCM, wrap in WAV
                    if "l16" in mime.lower() or "pcm" in mime.lower() or "raw" in mime.lower():
                        wav_bytes = pcm_to_wav(audio_bytes, self.SAMPLE_RATE, self.CHANNELS, self.SAMPLE_WIDTH)
                        print(f"[TTS] PCM→WAV conversion done, wav_size={len(wav_bytes)}")
                        return wav_bytes, "audio/wav"

                    # If already WAV, return as-is
                    if mime == "audio/wav" or audio_bytes[:4] == b"RIFF":
                        return audio_bytes, "audio/wav"

                    # Otherwise treat as PCM (Gemini L16 default)
                    wav_bytes = pcm_to_wav(audio_bytes, self.SAMPLE_RATE, self.CHANNELS, self.SAMPLE_WIDTH)
                    return wav_bytes, "audio/wav"

            raise RuntimeError("Gemini TTS returned no audio part in response")

        except Exception as e:
            print(f"[TTS] GeminiTTSProvider error: {e}")
            raise RuntimeError(f"Gemini TTS failed: {e}")
