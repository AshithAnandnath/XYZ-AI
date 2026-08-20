"""
AI Chat Pipeline — XYZ AI School Assistant

Flow:
  User message
    → intent extraction (Gemini)
    → entity resolution (name → student_id via DB search)
    → policy/RBAC check
    → tool execution (school_service)
    → natural response generation (Gemini)
    → ChatResponse
"""
import uuid
from datetime import date
from typing import Optional, Dict, Any, List
from sqlmodel import Session
from fastapi import HTTPException

from app.ai.schemas import (
    ChatRequest, ChatResponse, ChatMessage, ActionCard, IntentExtraction
)
from app.ai.providers.gemini_provider import GeminiLLMProvider
from app.core.security import UserContext
from app.services.school_service import (
    get_student_attendance,
    mark_attendance,
    get_school_attendance_analytics,
    create_escalation_request,
    resolve_student_from_name,
    search_students,
    create_student,
    create_class,
    get_all_students,
    get_all_classes,
)

# Global LLM provider instance
provider = GeminiLLMProvider()


def _today() -> str:
    """Return today's date as YYYY-MM-DD. Never hard-coded."""
    return date.today().isoformat()


def _resolve_student(
    session: Session,
    context: UserContext,
    entities,
    language: str
) -> Dict[str, Any]:
    """
    Resolve the target student from entities extracted by the LLM.
    Returns a result dict from resolve_student_from_name.
    """
    return resolve_student_from_name(
        session=session,
        context=context,
        student_name=entities.student_name or "",
        student_id=entities.student_id,
        class_id=entities.class_name  # treat class_name as filter hint
    )


def process_chat_message(
    request: ChatRequest,
    context: UserContext,
    session: Session
) -> ChatResponse:
    user_msg = request.message.strip()
    language = request.language or "en-IN"
    history = request.conversation_history or []
    conv_id = f"conv_{uuid.uuid4().hex[:8]}"

    # ── Handle pending confirmation (escalation etc.) ──────────────────────────
    if request.pending_confirmation:
        confirm_words = ["yes", "confirm", "sure", "proceed", "do it", "yeah", "ok", "okay",
                         "हाँ", "हां", "हाँ जी", "ठीक है", "ஆம்", "అవును", "ಹೌದು"]
        if any(w in user_msg.lower() for w in confirm_words):
            target_role = request.pending_confirmation.get("target_role", "management")
            subject = request.pending_confirmation.get("subject", "School Inquiry")
            msg_text = request.pending_confirmation.get("message", user_msg)

            tool_res = create_escalation_request(
                session=session,
                context=context,
                target_role=target_role,
                subject=subject,
                message=msg_text,
                confirmed=True
            )

            response_text = tool_res.get("message", "Request submitted successfully.")
            updated_history = history + [
                ChatMessage(role="user", content=user_msg),
                ChatMessage(role="assistant", content=response_text)
            ]

            return ChatResponse(
                conversation_id=conv_id,
                response=response_text,
                response_type="escalation",
                intent="ESCALATE_HUMAN",
                entities=request.pending_confirmation,
                language=language,
                tool_result=tool_res,
                tool_used="create_escalation_request",
                action_card=ActionCard(
                    type="escalation",
                    title="Callback Request Confirmed",
                    description=response_text,
                    payload=tool_res
                ),
                requires_confirmation=False,
                conversation_history=updated_history
            )

    # ── 1. Intent + Entity Extraction ──────────────────────────────────────────
    intent_ext: IntentExtraction = provider.extract_intent(
        message=user_msg,
        history=history,
        context=context,
        language=language
    )

    intent = intent_ext.intent
    entities = intent_ext.entities
    tool_result: Optional[Dict[str, Any]] = None
    tool_used: Optional[str] = None
    action_card: Optional[ActionCard] = None
    response_type = "text"
    requires_confirmation = False

    # ── Handle multi-turn student name reply after "Which student's attendance..." prompt ──
    last_ast = next((m for m in reversed(history) if m.role == "assistant"), None) if history else None
    if last_ast and ("which student" in last_ast.content.lower() or "specify the student" in last_ast.content.lower()):
        # User is answering with a student name (e.g. "Ashith" or "Ashith Sharma")
        clean_name = user_msg.strip()
        if len(clean_name) > 1 and clean_name.lower() not in ["cancel", "stop", "no"]:
            intent = "GET_ATTENDANCE"
            entities.student_name = clean_name

    # ── Handle numeric choice selection (e.g. user typed "2" after multi-student list) ─
    elif (user_msg.isdigit() or user_msg.lower() in ["first", "second", "third", "1st", "2nd", "3rd"]) and history:
        if last_ast and ("matching" in last_ast.content.lower() or "which student" in last_ast.content.lower()):
            lines = [l.strip() for l in last_ast.content.split("\n") if l.strip() and (l.strip()[0].isdigit() and "." in l.strip()[:4])]
            
            idx = None
            if user_msg.isdigit():
                idx = int(user_msg) - 1
            elif user_msg.lower() in ["first", "1st"]:
                idx = 0
            elif user_msg.lower() in ["second", "2nd"]:
                idx = 1
            elif user_msg.lower() in ["third", "3rd"]:
                idx = 2

            if idx is not None and 0 <= idx < len(lines):
                target_line = lines[idx]
                roll_val = None
                if "Roll:" in target_line:
                    roll_val = target_line.split("Roll:")[1].split(")")[0].strip()
                name_val = target_line.split(".")[1].split("—")[0].strip() if "—" in target_line else target_line
                
                stmt = select(Student).where(Student.name.ilike(f"%{name_val}%"))
                if roll_val:
                    stmt = stmt.where(Student.roll_number == roll_val)
                matched_st = session.exec(stmt).first()
                if matched_st:
                    entities.student_id = matched_st.id
                    entities.student_name = matched_st.name
                    if intent == "UNKNOWN":
                        intent = "GET_ATTENDANCE"

    # ── 2. Entity Resolution + Tool Execution ──────────────────────────────────
    try:

        # ── GET_ATTENDANCE ────────────────────────────────────────────────────
        if intent == "GET_ATTENDANCE":
            tool_used = "get_student_attendance"

            target_sid = None

            # 1. If explicit ID provided
            if entities.student_id:
                target_sid = entities.student_id

            # 2. If name provided, resolve from DB
            elif entities.student_name:
                resolution = _resolve_student(session, context, entities, language)
                if resolution.get("resolved"):
                    target_sid = resolution["student_id"]
                else:
                    clarification = resolution.get("clarification_needed", f"Could you clarify which student named '{entities.student_name}' you are inquiring about?")
                    updated_history = history + [
                        ChatMessage(role="user", content=user_msg),
                        ChatMessage(role="assistant", content=clarification)
                    ]
                    return ChatResponse(
                        conversation_id=conv_id,
                        response=clarification,
                        response_type="text",
                        intent=intent,
                        entities=entities.model_dump(),
                        language=language,
                        tool_result={"clarification": True, "matches": resolution.get("matches", [])},
                        conversation_history=updated_history
                    )

            # 3. If student role logged in, query their own attendance
            elif context.role == "student" and context.student_id:
                target_sid = context.student_id

            # 4. If parent role logged in and linked to child
            elif context.role == "parent" and context.allowed_student_ids:
                target_sid = context.allowed_student_ids[0]

            # 5. If user asked for class attendance (e.g., "Show attendance for my class")
            elif any(kw in user_msg.lower() for kw in ["my class", "for my class", "class attendance", "class summary"]):
                tool_used = "get_school_attendance_analytics"
                tool_result = get_school_attendance_analytics(session, context)
                response_type = "school_analytics"
                intent = "GET_ANALYTICS"
                action_card = ActionCard(
                    type="analytics",
                    title="Class Attendance Overview",
                    description=f"Class attendance summary for {context.full_name}'s assigned class.",
                    payload=tool_result
                )

            # 6. If teacher/principal and no student specified, ask which student
            else:
                response_text = "Which student's attendance would you like to view? Please specify the student's name."
                updated_history = history + [
                    ChatMessage(role="user", content=user_msg),
                    ChatMessage(role="assistant", content=response_text)
                ]
                return ChatResponse(
                    conversation_id=conv_id,
                    response=response_text,
                    response_type="text",
                    intent=intent,
                    entities=entities.model_dump(),
                    language=language,
                    conversation_history=updated_history
                )

            tool_result = get_student_attendance(session, context, target_sid)
            response_type = "attendance_summary"

            action_card = ActionCard(
                type="attendance_summary",
                title=f"Attendance — {tool_result.get('student_name')}",
                description=f"Attendance: {tool_result.get('attendance_percentage')}%",
                payload=tool_result
            )

        # ── MARK_ATTENDANCE ───────────────────────────────────────────────────
        elif intent == "MARK_ATTENDANCE":
            tool_used = "mark_attendance"

            if context.role not in ["teacher", "principal"]:
                response_type = "error"
                tool_result = {
                    "error": True,
                    "detail": "Access Denied: Only teachers and principals are authorized to mark attendance."
                }
            else:
                target_sid = None
                if entities.student_id:
                    target_sid = entities.student_id
                elif entities.student_name:
                    resolution = _resolve_student(session, context, entities, language)
                    if resolution.get("resolved"):
                        target_sid = resolution["student_id"]
                    else:
                        clarification = resolution.get("clarification_needed", f"Which student named '{entities.student_name}' should I mark attendance for?")
                        updated_history = history + [
                            ChatMessage(role="user", content=user_msg),
                            ChatMessage(role="assistant", content=clarification)
                        ]
                        return ChatResponse(
                            conversation_id=conv_id,
                            response=clarification,
                            response_type="text",
                            intent=intent,
                            entities=entities.model_dump(),
                            language=language,
                            tool_result={"clarification": True, "matches": resolution.get("matches", [])},
                            conversation_history=updated_history
                        )

                if target_sid:
                    status = entities.status or "present"
                    date_str = entities.date or _today()

                    tool_result = mark_attendance(
                        session=session,
                        context=context,
                        student_id=target_sid,
                        date_str=date_str,
                        status=status,
                        remarks=entities.message
                    )
                    response_type = "text"
                else:
                    response_type = "error"
                    tool_result = {"error": True, "detail": "Which student would you like to mark attendance for? Please specify the student's name."}

        # ── GET_ANALYTICS ─────────────────────────────────────────────────────
        elif intent == "GET_ANALYTICS":
            tool_used = "get_school_attendance_analytics"

            if context.role != "principal":
                response_type = "error"
                tool_result = {
                    "error": True,
                    "detail": "Access Denied: School-wide analytics access is restricted to School Management / Principal."
                }
            else:
                tool_result = get_school_attendance_analytics(session, context)
                response_type = "school_analytics"
                action_card = ActionCard(
                    type="analytics",
                    title="School Attendance Analytics",
                    description=f"Overall: {tool_result.get('overall_attendance_percentage')}%",
                    payload=tool_result
                )

        # ── ESCALATE_HUMAN ────────────────────────────────────────────────────
        elif intent == "ESCALATE_HUMAN":
            tool_used = "create_escalation_request"
            target_role = entities.target_role or "management"
            subject = entities.subject or "School Inquiry"

            esc_res = create_escalation_request(
                session=session,
                context=context,
                target_role=target_role,
                subject=subject,
                message=user_msg,
                confirmed=False
            )

            requires_confirmation = True
            response_type = "confirmation"
            tool_result = esc_res

            action_card = ActionCard(
                type="confirmation",
                title=f"Confirm Contact — {target_role.title()}",
                description=f"Submit callback request regarding '{subject}'?",
                payload={"target_role": target_role, "subject": subject, "message": user_msg}
            )

        # ── CREATE_STUDENT (conversational CRUD) ──────────────────────────────
        elif intent == "CREATE_STUDENT":
            tool_used = "create_student"

            if context.role not in ["teacher", "principal"]:
                response_type = "error"
                tool_result = {"error": True, "detail": "Only teachers and principals can add students."}
            elif not entities.student_name:
                response_type = "text"
                natural_response = "Sure, I can add a new student. What is the student's full name?"
                updated_history = history + [
                    ChatMessage(role="user", content=user_msg),
                    ChatMessage(role="assistant", content=natural_response)
                ]
                return ChatResponse(
                    conversation_id=conv_id, response=natural_response,
                    response_type="text", intent=intent,
                    entities=entities.model_dump(), language=language,
                    conversation_history=updated_history
                )
            elif not entities.class_name:
                response_type = "text"
                natural_response = f"Got it. Which class and section will {entities.student_name} be in? (e.g., 10-A)"
                updated_history = history + [
                    ChatMessage(role="user", content=user_msg),
                    ChatMessage(role="assistant", content=natural_response)
                ]
                return ChatResponse(
                    conversation_id=conv_id, response=natural_response,
                    response_type="text", intent=intent,
                    entities=entities.model_dump(), language=language,
                    conversation_history=updated_history
                )
            else:
                roll = entities.student_id or "N/A"
                tool_result = create_student(
                    session=session,
                    context=context,
                    name=entities.student_name,
                    class_id=entities.class_name,
                    roll_number=roll
                )
                response_type = "text"

    except HTTPException as http_err:
        response_type = "error"
        tool_result = {"error": True, "detail": http_err.detail}

    # ── 3. Natural Response Generation ─────────────────────────────────────────
    if tool_result and tool_result.get("error"):
        natural_response = f"I'm sorry. {tool_result.get('detail')}"
    elif tool_result and tool_result.get("no_data"):
        natural_response = f"I don't have any attendance records yet for {tool_result.get('student_name', 'this student')}. Records will appear once attendance is marked."
    else:
        natural_response = provider.generate_natural_response(
            user_message=user_msg,
            intent_extraction=intent_ext,
            tool_result=tool_result or {},
            context=context,
            language=language
        )

    updated_history = history + [
        ChatMessage(role="user", content=user_msg),
        ChatMessage(role="assistant", content=natural_response)
    ]

    return ChatResponse(
        conversation_id=conv_id,
        response=natural_response,
        response_type=response_type,
        intent=intent,
        entities=entities.model_dump(),
        language=language,
        tool_result=tool_result,
        tool_used=tool_used,
        action_card=action_card,
        requires_confirmation=requires_confirmation,
        conversation_history=updated_history
    )
