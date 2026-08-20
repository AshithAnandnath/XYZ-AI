from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from app.db.database import get_session
from app.db.models import User
from app.core.security import get_current_context, UserContext

router = APIRouter(prefix="/auth")

@router.get("/me")
def get_current_user_info(context: UserContext = Depends(get_current_context)):
    return {
        "user_id": context.user_id,
        "username": context.username,
        "full_name": context.full_name,
        "role": context.role,
        "student_id": context.student_id,
        "allowed_student_ids": context.allowed_student_ids,
        "allowed_class_ids": context.allowed_class_ids
    }

@router.get("/users")
def list_demo_users(session: Session = Depends(get_session)):
    users = session.exec(select(User)).all()
    return [
        {
            "id": u.id,
            "username": u.username,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role
        }
        for u in users
    ]
