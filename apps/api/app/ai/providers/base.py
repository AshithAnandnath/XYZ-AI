from abc import ABC, abstractmethod
from typing import List, Dict, Any
from app.ai.schemas import IntentExtraction, ChatMessage
from app.core.security import UserContext

class BaseLLMProvider(ABC):

    @abstractmethod
    def extract_intent(
        self,
        message: str,
        history: List[ChatMessage],
        context: UserContext,
        language: str
    ) -> IntentExtraction:
        """Extract structured intent and entities from user message."""
        pass

    @abstractmethod
    def generate_natural_response(
        self,
        user_message: str,
        intent_extraction: IntentExtraction,
        tool_result: Dict[str, Any],
        context: UserContext,
        language: str
    ) -> str:
        """Generate human-like response tailored to user's role persona and requested language."""
        pass
