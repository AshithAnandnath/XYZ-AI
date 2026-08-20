import os
import json
import re
from typing import List, Dict, Any
from google import genai
from google.genai import types
from app.ai.providers.base import BaseLLMProvider
from app.ai.schemas import IntentExtraction, Entities, ChatMessage
from app.core.security import UserContext
from app.core.config import settings

SYSTEM_INTENT_PROMPT = """You are the intent extraction engine for XYZ AI School Assistant.
Analyze the user message and output strictly valid JSON matching the required schema.

Allowed Intents:
- GET_ATTENDANCE (Student asking for their attendance, parent asking for child's attendance, teacher/principal checking attendance)
- MARK_ATTENDANCE (Teacher/principal marking a student present or absent or late)
- GET_ANALYTICS (Principal or teacher requesting school-wide or class attendance summary/analytics)
- ESCALATE_HUMAN (User asking to talk to teacher, contact principal, call school management, or asking for human help)
- CREATE_STUDENT (Teacher/principal adding a new student to the system)
- GREETING (Hello, hi, good morning, etc.)
- UNKNOWN (Other general queries)

Entities to extract:
- student_name: name of student if mentioned (e.g., "Rahul" or "Priya Nair")
- student_id: student ID if mentioned
- date: date if mentioned (YYYY-MM-DD or relative like "today", "yesterday")
- status: "present", "absent", or "late"
- class_name: class if mentioned (e.g. "10-A" or "8-B")
- target_role: "teacher" or "management"
- subject: subject for escalation/query

IMPORTANT:
- Never invent student IDs. If student_id is not in the message, set it to null.
- student_name must be extracted ONLY if an actual person's name is explicitly mentioned (e.g. "Rahul", "Priya", "Ashith").
- Conversational filler words, noise, and start-words (such as "Again", "OK", "Okay", "Hey", "Um", "Uh", "So", "Well", "Prediction", "Gonna", "Please", "Can", "Tell", "Show") MUST NEVER be extracted as student_name.
- If user role is "student" asking "How many class did I miss?" or "What is my attendance?", student_name is null because the student is asking about their own record.
- class_name should be normalized to Grade-Section format (e.g. "10-A").

Format output strictly as JSON:
{
  "intent": "GET_ATTENDANCE",
  "entities": {
    "student_name": null,
    "student_id": null,
    "date": null,
    "status": null,
    "class_name": null,
    "target_role": null,
    "subject": null,
    "message": null
  },
  "needs_clarification": false,
  "clarification_question": null,
  "requires_confirmation": false,
  "language": "en-IN"
}
"""

class GeminiLLMProvider(BaseLLMProvider):
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
        self.client = None
        if self.api_key:
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                print(f"Failed to initialize Gemini Client: {e}")

    def _get_client(self):
        if not self.client and (settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")):
            try:
                self.client = genai.Client(api_key=settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY"))
            except Exception as e:
                print(f"Retry init Gemini Client failed: {e}")
        return self.client

    def _fallback_intent_extraction(self, message: str, context: UserContext, language: str) -> IntentExtraction:
        msg_lower = message.lower()

        # Add student intent
        if any(k in msg_lower for k in ["add student", "new student", "enroll", "admission", "register student"]):
            return IntentExtraction(
                intent="CREATE_STUDENT",
                entities=Entities(),
                language=language
            )

        # Mark attendance intent
        if any(k in msg_lower for k in ["mark", "absent", "late"]) and context.role in ["teacher", "principal"]:
            # Extract status
            status = "absent" if "absent" in msg_lower else ("present" if "present" in msg_lower else "late")
            # Extract student name (simple heuristic: word after 'mark')
            student_name = None
            words = msg_lower.split()
            for i, w in enumerate(words):
                if w == "mark" and i + 1 < len(words):
                    candidate = words[i + 1]
                    if candidate not in ("attendance", "as", "the", "a"):
                        student_name = candidate.title()
                    break
            return IntentExtraction(
                intent="MARK_ATTENDANCE",
                entities=Entities(
                    student_id=context.allowed_student_ids[0] if (not student_name and context.allowed_student_ids) else None,
                    student_name=student_name,
                    status=status
                ),
                language=language
            )

        # Escalation intent
        if any(k in msg_lower for k in ["talk", "call", "contact", "teacher", "principal", "management", "escalate"]):
            target_role = "teacher" if "teacher" in msg_lower else "management"
            return IntentExtraction(
                intent="ESCALATE_HUMAN",
                entities=Entities(target_role=target_role, subject="School Inquiry", message=message),
                requires_confirmation=True,
                language=language
            )

        # Analytics intent
        if any(k in msg_lower for k in ["overall", "analytics", "school attendance", "lowest", "class summary", "school-wide"]):
            return IntentExtraction(
                intent="GET_ANALYTICS",
                entities=Entities(),
                language=language
            )

        # Get attendance intent — resolve student from context, not hardcoded
        if any(k in msg_lower for k in ["attendance", "miss", "percentage", "how many", "classes", "days"]):
            student_name = None
            # Filter filler & noise words
            filler_words = [
                "what", "how", "show", "many", "classes", "did", "miss", "percentage", 
                "attendance", "the", "my", "is", "again", "ok", "okay", "gonna", "prediction",
                "sports", "sport", "next", "get", "their", "will", "be", "tell", "me"
            ]
            for word in message.split():
                clean = re.sub(r'[^a-zA-Z]', '', word)
                if len(clean) > 2 and clean[0].isupper() and clean.lower() not in filler_words:
                    student_name = clean
                    break
            
            # If logged in student is asking about attendance without naming someone else, clear student_name
            if context.role == "student" and any(kw in msg_lower for kw in ["my", "i", "did i"]):
                student_name = None

            return IntentExtraction(
                intent="GET_ATTENDANCE",
                entities=Entities(
                    student_id=context.student_id if not student_name else None,
                    student_name=student_name
                ),
                language=language
            )

        # Greeting
        if any(k in msg_lower for k in ["hello", "hi", "namaste", "hey", "good morning", "good afternoon", "good evening"]):
            return IntentExtraction(
                intent="GREETING",
                entities=Entities(),
                language=language
            )

        return IntentExtraction(
            intent="UNKNOWN",
            entities=Entities(),
            language=language
        )

    def _fallback_natural_response(
        self,
        intent: str,
        tool_result: Dict[str, Any],
        context: UserContext,
        intent_extraction: IntentExtraction
    ) -> str:
        persona = {
            "student": "Friendly, encouraging Academic Assistant",
            "parent": "Caring, supportive Parent Support Assistant",
            "teacher": "Professional Teaching Assistant",
            "principal": "Executive Management Assistant"
        }.get(context.role, "Helpful School Assistant")

        if intent == "GET_ATTENDANCE" and tool_result:
            name = tool_result.get("student_name", "the student")
            pct = tool_result.get("attendance_percentage", 0.0)
            pres = tool_result.get("present_days", 0)
            abs_d = tool_result.get("absent_days", 0)
            tot = tool_result.get("total_days", 0)
            return f"Attendance summary for {name}: Current attendance is {pct}% ({pres} days present, {abs_d} days absent out of {tot} total school days)."

        elif intent == "MARK_ATTENDANCE" and tool_result:
            return tool_result.get("message", "Attendance updated successfully.")

        elif intent == "GET_ANALYTICS" and tool_result:
            pct = tool_result.get("overall_attendance_percentage", 0.0)
            lowest = tool_result.get("lowest_attendance_class", {})
            lowest_str = f" {lowest.get('class_name')} currently has the lowest attendance at {lowest.get('attendance_percentage')}%." if lowest else ""
            return f"School-wide Attendance Summary: The overall school attendance is {pct}%.{lowest_str}"

        elif intent == "ESCALATE_HUMAN":
            if tool_result and tool_result.get("success"):
                return tool_result.get("message", "Support request confirmed.")
            else:
                target = intent_extraction.entities.target_role if (intent_extraction and intent_extraction.entities) else "management"
                return f"I have prepared a callback request for school {target or 'management'}. Please confirm if you would like me to submit this request."

        elif intent == "GREETING":
            return f"Hello {context.full_name}! I am your XYZ AI {persona}. How may I help you with school attendance or records today?"

        return "I am here to assist you with school attendance records, class reports, and teacher contact. What details would you like to view?"

    def extract_intent(
        self,
        message: str,
        history: List[ChatMessage],
        context: UserContext,
        language: str
    ) -> IntentExtraction:
        client = self._get_client()
        if not client:
            return self._fallback_intent_extraction(message, context, language)

        try:
            prompt = f"User Role: {context.role}\nUser Message: {message}\nLanguage: {language}"
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INTENT_PROMPT,
                    response_mime_type="application/json",
                    temperature=0.1
                )
            )
            data = json.loads(response.text)
            entities_dict = data.get("entities", {})
            return IntentExtraction(
                intent=data.get("intent", "UNKNOWN"),
                entities=Entities(**entities_dict),
                needs_clarification=data.get("needs_clarification", False),
                clarification_question=data.get("clarification_question"),
                requires_confirmation=data.get("requires_confirmation", False),
                language=language
            )
        except Exception as err:
            print(f"Gemini intent extraction error: {err}. Using resilient fallback.")
            return self._fallback_intent_extraction(message, context, language)

    def generate_natural_response(
        self,
        user_message: str,
        intent_extraction: IntentExtraction,
        tool_result: Dict[str, Any],
        context: UserContext,
        language: str
    ) -> str:
        intent = intent_extraction.intent
        client = self._get_client()

        if not client:
            return self._fallback_natural_response(intent, tool_result or {}, context, intent_extraction)

        persona = {
            "student": "Friendly, encouraging Academic Assistant",
            "parent": "Caring, supportive Parent Support Assistant",
            "teacher": "Professional Teaching Assistant",
            "principal": "Executive Management Assistant"
        }.get(context.role, "Helpful School Assistant")

        try:
            system_instruction = f"""You are XYZ AI, a human-like multilingual school assistant.
You are assisting the authenticated user: {context.full_name} (Role: {context.role}).
Persona tone: {persona}

CRITICAL RULES:
1. The currently selected user language is: {language}. Generate the final user-facing response ENTIRELY in that language.
2. Never output JSON to the end user. Never output Python dictionaries or raw tool execution dumps.
3. Summarize school information clearly in natural conversational text.
4. Keep numerical values and percentages accurate based on the tool execution result.
5. If the tool returns no record or an error, state it clearly without hallucinating.
6. Return ONLY natural conversational text.
"""
            prompt = f"""User Message: {user_message}
Extracted Intent: {intent}
Tool Execution Result: {json.dumps(tool_result)}
"""
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.3
                )
            )

            raw_text = response.text.strip()
            cleaned_text = re.sub(r'\{[^{}]*\}', '', raw_text).strip()
            if not cleaned_text or len(cleaned_text) < 5:
                return self._fallback_natural_response(intent, tool_result or {}, context, intent_extraction)

            return cleaned_text

        except Exception as err:
            print(f"Gemini natural response generation error: {err}. Using resilient natural fallback.")
            return self._fallback_natural_response(intent, tool_result or {}, context, intent_extraction)
