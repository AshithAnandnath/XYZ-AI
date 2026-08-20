from typing import Optional, List
from pydantic import BaseModel
from fastapi import Header, HTTPException, Depends
from sqlmodel import Session, select
from app.db.database import get_session
from app.db.models import User, Parent, ParentStudentLink, Teacher, TeacherClassLink, Student

class UserContext(BaseModel):
    user_id: str
    username: str
    full_name: str
    role: str
    student_id: Optional[str] = None
    allowed_student_ids: List[str] = []
    allowed_class_ids: List[str] = []

def get_user_context_by_username(username: str, session: Session) -> UserContext:
    user = session.exec(select(User).where(User.username == username)).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"User {username} not found")

    context = UserContext(
        user_id=user.id,
        username=user.username,
        full_name=user.full_name,
        role=user.role
    )

    if user.role == "student":
        student = session.exec(select(Student).where(Student.user_id == user.id)).first()
        if student:
            context.student_id = student.id
            context.allowed_student_ids = [student.id]
            context.allowed_class_ids = [student.class_id]

    elif user.role == "parent":
        parent = session.exec(select(Parent).where(Parent.user_id == user.id)).first()
        if parent:
            links = session.exec(select(ParentStudentLink).where(ParentStudentLink.parent_id == parent.id)).all()
            context.allowed_student_ids = [link.student_id for link in links]

    elif user.role == "teacher":
        teacher = session.exec(select(Teacher).where(Teacher.user_id == user.id)).first()
        if teacher:
            t_links = session.exec(select(TeacherClassLink).where(TeacherClassLink.teacher_id == teacher.id)).all()
            context.allowed_class_ids = [link.class_id for link in t_links]
            all_students = session.exec(select(Student)).all()
            context.allowed_student_ids = [s.id for s in all_students]

    elif user.role == "principal":
        # Principal has access to all students and classes
        all_students = session.exec(select(Student)).all()
        context.allowed_student_ids = [s.id for s in all_students]

    return context

def get_current_context(
    x_demo_user: Optional[str] = Header("student.demo", alias="X-Demo-User"),
    session: Session = Depends(get_session)
) -> UserContext:
    """Extract authenticated context from X-Demo-User header (or JWT in future)."""
    return get_user_context_by_username(x_demo_user or "student.demo", session)
