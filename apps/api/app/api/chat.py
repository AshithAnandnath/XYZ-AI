from fastapi import APIRouter, Depends
from sqlmodel import Session
from app.db.database import get_session
from app.core.security import get_current_context, UserContext
from app.ai.schemas import ChatRequest, ChatResponse
from app.ai.pipeline import process_chat_message

router = APIRouter()

@router.post("/chat", response_model=ChatResponse)
def handle_chat_turn(
    request: ChatRequest,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    return process_chat_message(
        request=request,
        context=context,
        session=session
    )
