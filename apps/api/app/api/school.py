"""
School REST API — attendance, analytics, CRUD, entity search.

All endpoints are scoped to the authenticated user context.
"""

from typing import Optional, List
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlmodel import Session
from app.db.database import get_session
from app.core.security import get_current_context, UserContext
from app.services.school_service import (
    get_student_attendance,
    mark_attendance,
    get_school_attendance_analytics,
    create_escalation_request,
    search_students,
    resolve_student_from_name,
    get_all_students,
    get_all_classes,
    create_student,
    create_class,
    create_parent_and_link,
    remove_student_record,
)

router = APIRouter(prefix="/school")


# ─────────────────────────────────────────────
# Request Schemas
# ─────────────────────────────────────────────

class MarkAttendancePayload(BaseModel):
    student_id: str
    date: str
    status: str  # present | absent | late
    remarks: Optional[str] = None

class EscalationPayload(BaseModel):
    target_role: str
    subject: str
    message: str
    confirmed: bool = False

class CreateStudentPayload(BaseModel):
    name: str
    class_id: str
    roll_number: str
    admission_number: Optional[str] = None

class CreateClassPayload(BaseModel):
    class_name: str
    section: str
    grade_level: int

class CreateParentPayload(BaseModel):
    parent_name: str
    student_id: str
    phone: Optional[str] = ""
    email: Optional[str] = ""

class RemoveStudentPayload(BaseModel):
    student_id: str
    confirmed: bool = False


# ─────────────────────────────────────────────
# Attendance
# ─────────────────────────────────────────────

@router.get("/attendance")
def fetch_attendance(
    student_id: Optional[str] = Query(None),
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    return get_student_attendance(session, context, student_id)

@router.post("/attendance/mark")
def mark_student_attendance(
    payload: MarkAttendancePayload,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    return mark_attendance(
        session=session, context=context,
        student_id=payload.student_id, date_str=payload.date,
        status=payload.status, remarks=payload.remarks
    )


# ─────────────────────────────────────────────
# Analytics
# ─────────────────────────────────────────────

@router.get("/analytics")
def fetch_school_analytics(
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    return get_school_attendance_analytics(session, context)


# ─────────────────────────────────────────────
# Escalation
# ─────────────────────────────────────────────

@router.post("/escalate")
def escalate_issue(
    payload: EscalationPayload,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    return create_escalation_request(
        session=session, context=context,
        target_role=payload.target_role, subject=payload.subject,
        message=payload.message, confirmed=payload.confirmed
    )


# ─────────────────────────────────────────────
# Entity Search / Resolution (AI + Admin UI)
# ─────────────────────────────────────────────

@router.get("/students/search")
def search_students_endpoint(
    q: str = Query(..., min_length=1, description="Search query (name or roll number)"),
    class_id: Optional[str] = Query(None),
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """Dynamic student search — scoped to authenticated user's permissions."""
    results = search_students(session, context, q, class_id)
    return {"students": results, "count": len(results)}

@router.get("/students")
def list_students(
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """List all students in scope for authenticated user."""
    results = get_all_students(session, context)
    return {"students": results, "count": len(results)}

@router.get("/classes")
def list_classes(
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """List all classes."""
    results = get_all_classes(session)
    return {"classes": results, "count": len(results)}


# ─────────────────────────────────────────────
# CRUD — Students, Classes, Parents
# ─────────────────────────────────────────────

@router.post("/students")
def create_student_endpoint(
    payload: CreateStudentPayload,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """Create a new student. Requires teacher or principal role."""
    return create_student(
        session=session, context=context,
        name=payload.name, class_id=payload.class_id,
        roll_number=payload.roll_number, admission_number=payload.admission_number
    )

@router.post("/classes")
def create_class_endpoint(
    payload: CreateClassPayload,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """Create a new class. Requires principal role."""
    return create_class(
        session=session, context=context,
        class_name=payload.class_name, section=payload.section,
        grade_level=payload.grade_level
    )

@router.post("/parents")
def create_parent_endpoint(
    payload: CreateParentPayload,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """Create a parent and link to student. Requires principal role."""
    return create_parent_and_link(
        session=session, context=context,
        parent_name=payload.parent_name, student_id=payload.student_id,
        phone=payload.phone or "", email=payload.email or ""
    )

@router.post("/students/remove")
def remove_student_endpoint(
    payload: RemoveStudentPayload,
    context: UserContext = Depends(get_current_context),
    session: Session = Depends(get_session)
):
    """Remove a student. Requires teacher/principal with confirmation."""
    return remove_student_record(
        session=session, context=context,
        student_id=payload.student_id, confirmed=payload.confirmed
    )
