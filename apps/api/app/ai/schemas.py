import uuid
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field

class Entities(BaseModel):
    student_name: Optional[str] = None
    student_id: Optional[str] = None
    date: Optional[str] = None
    status: Optional[str] = None  # present | absent | late
    class_name: Optional[str] = None
    target_role: Optional[str] = None  # teacher | management
    subject: Optional[str] = None
    message: Optional[str] = None

class IntentExtraction(BaseModel):
    intent: str  # GET_ATTENDANCE | MARK_ATTENDANCE | GET_ANALYTICS | ESCALATE_HUMAN | GREETING | UNKNOWN
    entities: Entities = Field(default_factory=Entities)
    needs_clarification: bool = False
    clarification_question: Optional[str] = None
    requires_confirmation: bool = False
    language: str = "en-IN"

class ChatMessage(BaseModel):
    role: str  # user | assistant | system
    content: str
    timestamp: Optional[str] = None
    tool_calls: Optional[List[Dict[str, Any]]] = None

class ConversationState(BaseModel):
    user_id: str
    role: str
    language: str = "en-IN"
    intent: Optional[str] = None
    entities: Optional[Entities] = None
    pending_confirmation: Optional[Dict[str, Any]] = None
    last_tool_result: Optional[Dict[str, Any]] = None

class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = "en-IN"
    conversation_history: Optional[List[ChatMessage]] = Field(default_factory=list)
    pending_confirmation: Optional[Dict[str, Any]] = None

class ActionCard(BaseModel):
    type: str  # confirmation | escalation | attendance_summary | analytics | error
    title: str
    description: str
    payload: Dict[str, Any]

class ChatResponse(BaseModel):
    conversation_id: str = Field(default_factory=lambda: f"conv_{uuid.uuid4().hex[:8]}")
    response: str
    response_type: str = "text"  # text | attendance_summary | attendance_details | school_analytics | student_profile | confirmation | escalation | error
    intent: str
    entities: Dict[str, Any]
    language: str = "en-IN"
    tool_result: Optional[Dict[str, Any]] = None
    tool_used: Optional[str] = None
    action_card: Optional[ActionCard] = None
    requires_confirmation: bool = False
    conversation_history: List[ChatMessage]
