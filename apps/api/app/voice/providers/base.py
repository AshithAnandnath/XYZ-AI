from abc import ABC, abstractmethod
from typing import Optional, Dict, Any, Tuple

class SpeechToTextProvider(ABC):
    @abstractmethod
    def transcribe(self, audio_bytes: bytes, language: str = "en-IN") -> str:
        """Transcribe audio bytes to text transcript."""
        pass

class TextToSpeechProvider(ABC):
    @abstractmethod
    def synthesize(self, text: str, language: str = "en-IN", voice: Optional[str] = None) -> Tuple[bytes, str]:
        """Synthesize text to audio bytes and content_type (e.g. audio/wav or audio/mp3)."""
        pass
