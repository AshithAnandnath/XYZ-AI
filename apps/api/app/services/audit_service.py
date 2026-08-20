from sqlmodel import Session
from app.db.models import AuditEvent
from app.core.security import UserContext

def log_audit_event(
    session: Session,
    context: UserContext,
    action: str,
    resource: str,
    details: str = None
):
    event = AuditEvent(
        user_id=context.user_id,
        role=context.role,
        action=action,
        resource=resource,
        details=details
    )
    session.add(event)
    session.commit()
