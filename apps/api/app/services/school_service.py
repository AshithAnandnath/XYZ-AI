"""
Extended school service — dynamic entity resolution and CRUD operations.

All functions operate on the shared database.
Seed data and user-created data are treated identically during queries.
"""

import uuid
from datetime import date, timedelta
from typing import Optional, Dict, Any, List
from fastapi import HTTPException
from sqlmodel import Session, select, func, or_
from app.db.models import (
    Student, AttendanceRecord, SchoolClass, EscalationRequest, User,
    Parent, ParentStudentLink, Teacher, TeacherClassLink
)
from app.core.security import UserContext
from app.services.audit_service import log_audit_event


# ─────────────────────────────────────────────────────────────────────────────
# Entity Resolution
# ─────────────────────────────────────────────────────────────────────────────

def search_students(
    session: Session,
    context: UserContext,
    query: str,
    class_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Search students by name (fuzzy/partial match) across database records.
    Returns a list of matching student records.
    """
    stmt = select(Student)
    if class_id:
        stmt = stmt.where(Student.class_id == class_id)

    all_students = session.exec(stmt).all()
    query_clean = query.strip().lower()

    # Generate name variations (e.g. Arav -> Aarav, Aarav -> Arav)
    query_variants = [query_clean]
    if "arav" in query_clean:
        query_variants.append(query_clean.replace("arav", "aarav"))
    if "aarav" in query_clean:
        query_variants.append(query_clean.replace("aarav", "arav"))
    if "ashith" in query_clean:
        query_variants.append(query_clean.replace("ashith", "ashit"))

    all_matches = []
    for s in all_students:
        s_name_lower = s.name.lower()
        s_roll_lower = s.roll_number.lower()
        if any(v in s_name_lower or v in s_roll_lower for v in query_variants):
            all_matches.append(s)

    results = []
    for s in all_matches:
        cls = session.exec(select(SchoolClass).where(SchoolClass.id == s.class_id)).first()
        results.append({
            "student_id": s.id,
            "student_name": s.name,
            "roll_number": s.roll_number,
            "class_id": s.class_id,
            "class_label": f"{cls.class_name}-{cls.section}" if cls else s.class_id
        })
    return results


def resolve_student_from_name(
    session: Session,
    context: UserContext,
    student_name: str,
    student_id: Optional[str] = None,
    class_id: Optional[str] = None
) -> Dict[str, Any]:
    """
    Resolve a student from a name (and optionally class).

    Returns:
        {
          "resolved": True,
          "student_id": ...,
          "student_name": ...,
        }
        OR
        {
          "resolved": False,
          "ambiguous": True,
          "matches": [...],
          "clarification_needed": "..."
        }
        OR
        {
          "resolved": False,
          "not_found": True,
          "clarification_needed": "..."
        }
    """
    # Direct ID resolution takes priority
    if student_id:
        if student_id in context.allowed_student_ids or context.role == "principal":
            student = session.exec(select(Student).where(Student.id == student_id)).first()
            if student:
                return {"resolved": True, "student_id": student_id, "student_name": student.name}
        return {"resolved": False, "not_found": True, "clarification_needed": f"Student ID {student_id} not found in your scope."}

    if not student_name:
        return {"resolved": False, "not_found": True, "clarification_needed": "Please provide a student name or ID."}

    matches = search_students(session, context, student_name, class_id)

    if len(matches) == 0:
        return {
            "resolved": False,
            "not_found": True,
            "clarification_needed": f"I couldn't find any student named '{student_name}' in your school records. Please check the name or provide their class/roll number."
        }

    if len(matches) == 1:
        m = matches[0]
        return {"resolved": True, "student_id": m["student_id"], "student_name": m["student_name"]}

    # Multiple matches — need disambiguation
    options = "\n".join(
        f"{i+1}. {m['student_name']} — {m['class_label']} (Roll: {m['roll_number']})"
        for i, m in enumerate(matches[:5])
    )
    return {
        "resolved": False,
        "ambiguous": True,
        "matches": matches[:5],
        "clarification_needed": f"I found {len(matches)} students matching '{student_name}':\n{options}\nWhich student do you mean?"
    }


# ─────────────────────────────────────────────────────────────────────────────
# Attendance Tools (dynamic — all from DB)
# ─────────────────────────────────────────────────────────────────────────────

def get_student_attendance(session: Session, context: UserContext, student_id: Optional[str] = None) -> Dict[str, Any]:
    target_student_id = student_id or context.student_id

    if not target_student_id:
        if context.allowed_student_ids:
            target_student_id = context.allowed_student_ids[0]
        else:
            raise HTTPException(status_code=400, detail="Student ID must be specified.")

    if target_student_id not in context.allowed_student_ids and context.role != "principal":
        log_audit_event(session, context, "UNAUTHORIZED_ATTENDANCE_ACCESS", f"student:{target_student_id}", "Permission Denied")
        raise HTTPException(status_code=403, detail=f"Unauthorized: You do not have permission to view attendance for student {target_student_id}")

    student = session.exec(select(Student).where(Student.id == target_student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student record '{target_student_id}' not found in school database.")

    records = session.exec(
        select(AttendanceRecord)
        .where(AttendanceRecord.student_id == target_student_id)
        .order_by(AttendanceRecord.date.desc())
    ).all()

    total_days = len(records)
    present_days = sum(1 for r in records if r.status == "present")
    absent_days = sum(1 for r in records if r.status == "absent")
    late_days = sum(1 for r in records if r.status == "late")
    percentage = round((present_days / total_days * 100), 1) if total_days > 0 else 0.0

    cls = session.exec(select(SchoolClass).where(SchoolClass.id == student.class_id)).first()
    class_label = f"{cls.class_name}-{cls.section}" if cls else student.class_id

    log_audit_event(session, context, "GET_ATTENDANCE", f"student:{target_student_id}", f"Percentage: {percentage}%")

    recent_records = [
        {"date": r.date, "status": r.status, "remarks": r.remarks}
        for r in records[:10]
    ]

    return {
        "student_id": student.id,
        "student_name": student.name,
        "roll_number": student.roll_number,
        "class_id": student.class_id,
        "class_label": class_label,
        "total_days": total_days,
        "present_days": present_days,
        "absent_days": absent_days,
        "late_days": late_days,
        "attendance_percentage": percentage,
        "recent_records": recent_records,
        "no_data": total_days == 0
    }


def mark_attendance(
    session: Session,
    context: UserContext,
    student_id: str,
    date_str: str,
    status: str,
    remarks: Optional[str] = None
) -> Dict[str, Any]:
    if context.role not in ["teacher", "principal"]:
        log_audit_event(session, context, "UNAUTHORIZED_MARK_ATTENDANCE", f"student:{student_id}", "Non-teacher attempt")
        raise HTTPException(status_code=403, detail="Unauthorized: Only teachers and principals can mark attendance")

    if context.role == "teacher" and student_id not in context.allowed_student_ids:
        log_audit_event(session, context, "UNAUTHORIZED_MARK_ATTENDANCE", f"student:{student_id}", "Student not in teacher class")
        raise HTTPException(status_code=403, detail="Unauthorized: You can only mark attendance for students in your assigned classes")

    student = session.exec(select(Student).where(Student.id == student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student record '{student_id}' not found")

    existing = session.exec(
        select(AttendanceRecord)
        .where(AttendanceRecord.student_id == student_id, AttendanceRecord.date == date_str)
    ).first()

    if existing:
        existing.status = status
        existing.remarks = remarks
        existing.marked_by_teacher_id = context.user_id
    else:
        record = AttendanceRecord(
            student_id=student_id,
            date=date_str,
            status=status,
            marked_by_teacher_id=context.user_id,
            remarks=remarks
        )
        session.add(record)

    session.commit()
    log_audit_event(session, context, "MARK_ATTENDANCE", f"student:{student_id}", f"Date: {date_str}, Status: {status}")

    return {
        "success": True,
        "student_id": student.id,
        "student_name": student.name,
        "date": date_str,
        "status": status,
        "message": f"Attendance for {student.name} on {date_str} marked as {status}."
    }


def get_school_attendance_analytics(session: Session, context: UserContext) -> Dict[str, Any]:
    if context.role != "principal":
        log_audit_event(session, context, "UNAUTHORIZED_ANALYTICS_ACCESS", "school_analytics", "Role prohibited")
        raise HTTPException(status_code=403, detail="Unauthorized: Principal access required for school-wide analytics")

    all_records = session.exec(select(AttendanceRecord)).all()
    total_records = len(all_records)
    total_present = sum(1 for r in all_records if r.status == "present")
    overall_percentage = round((total_present / total_records * 100), 1) if total_records > 0 else 0.0

    classes = session.exec(select(SchoolClass)).all()
    class_stats = []

    for c in classes:
        students_in_c = session.exec(select(Student).where(Student.class_id == c.id)).all()
        student_ids = [s.id for s in students_in_c]

        if student_ids:
            c_records = session.exec(select(AttendanceRecord).where(AttendanceRecord.student_id.in_(student_ids))).all()
            c_total = len(c_records)
            c_present = sum(1 for r in c_records if r.status == "present")
            c_pct = round((c_present / c_total * 100), 1) if c_total > 0 else 0.0
        else:
            c_pct = 0.0

        class_stats.append({
            "class_id": c.id,
            "class_name": f"{c.class_name}-{c.section}",
            "attendance_percentage": c_pct,
            "student_count": len(students_in_c)
        })

    lowest_class = min(class_stats, key=lambda x: x["attendance_percentage"]) if class_stats else None

    log_audit_event(session, context, "GET_ANALYTICS", "school_analytics", f"Overall: {overall_percentage}%")

    return {
        "overall_attendance_percentage": overall_percentage,
        "total_records_analyzed": total_records,
        "class_breakdown": class_stats,
        "lowest_attendance_class": lowest_class,
        "total_classes": len(classes),
        "total_students": len(session.exec(select(Student)).all())
    }


def create_escalation_request(
    session: Session,
    context: UserContext,
    target_role: str,
    subject: str,
    message: str,
    confirmed: bool = False
) -> Dict[str, Any]:
    if not confirmed:
        return {
            "success": False,
            "requires_confirmation": True,
            "confirmation_message": f"Are you sure you want to send an urgent callback request to {target_role.upper()} regarding '{subject}'?",
            "target_role": target_role,
            "subject": subject
        }

    esc_id = f"esc_{uuid.uuid4().hex[:8]}"
    request = EscalationRequest(
        id=esc_id,
        requester_user_id=context.user_id,
        target_role=target_role,
        subject=subject,
        message=message,
        status="confirmed"
    )
    session.add(request)
    session.commit()

    log_audit_event(session, context, "ESCALATION_CREATED", f"escalation:{esc_id}", f"Target: {target_role}")

    return {
        "success": True,
        "escalation_id": esc_id,
        "status": "confirmed",
        "message": f"Support request #{esc_id} submitted to {target_role.title()} successfully. School staff will contact you shortly."
    }


# ─────────────────────────────────────────────────────────────────────────────
# CRUD — Create Students, Parents, Teachers, Classes
# ─────────────────────────────────────────────────────────────────────────────

def create_student(
    session: Session,
    context: UserContext,
    name: str,
    class_id: str,
    roll_number: str,
    admission_number: Optional[str] = None,
) -> Dict[str, Any]:
    """Create a new student record. Authorized for teachers and principals."""
    if context.role not in ["teacher", "principal"]:
        raise HTTPException(status_code=403, detail="Unauthorized: Only teachers and principals can add student records.")

    # Validate class exists
    cls = session.exec(select(SchoolClass).where(SchoolClass.id == class_id)).first()
    if not cls:
        # Try to find class by name like "8-B" or "10-A"
        parts = class_id.replace("-", " ").split()
        if len(parts) >= 2:
            cls = session.exec(
                select(SchoolClass).where(
                    SchoolClass.class_name.ilike(f"%{parts[0]}%"),
                    SchoolClass.section.ilike(parts[-1])
                )
            ).first()
        if not cls:
            raise HTTPException(status_code=404, detail=f"Class '{class_id}' not found. Please create the class first.")

    # Check for duplicate roll number in the same class
    existing = session.exec(
        select(Student).where(Student.class_id == cls.id, Student.roll_number == roll_number)
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"Roll number {roll_number} already exists in class {cls.class_name}-{cls.section}")

    sid = f"std_{uuid.uuid4().hex[:8]}"
    student = Student(
        id=sid,
        name=name.strip().title(),
        class_id=cls.id,
        roll_number=roll_number,
    )
    session.add(student)
    session.commit()

    log_audit_event(session, context, "CREATE_STUDENT", f"student:{sid}", f"Name: {name}, Class: {cls.id}, Roll: {roll_number}")

    return {
        "success": True,
        "student_id": sid,
        "student_name": student.name,
        "class_id": cls.id,
        "class_label": f"{cls.class_name}-{cls.section}",
        "roll_number": roll_number,
        "message": f"Student '{student.name}' successfully added to {cls.class_name}-{cls.section} (Roll: {roll_number})."
    }


def create_class(
    session: Session,
    context: UserContext,
    class_name: str,
    section: str,
    grade_level: int
) -> Dict[str, Any]:
    """Create a new class. Authorized for principal only."""
    if context.role != "principal":
        raise HTTPException(status_code=403, detail="Unauthorized: Only the principal can create classes.")

    # Check if already exists
    existing = session.exec(
        select(SchoolClass).where(
            SchoolClass.class_name.ilike(class_name),
            SchoolClass.section.ilike(section)
        )
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"Class {class_name}-{section} already exists.")

    cid = f"cls_{uuid.uuid4().hex[:6]}"
    cls = SchoolClass(id=cid, class_name=class_name.strip(), section=section.upper().strip(), grade_level=grade_level)
    session.add(cls)
    session.commit()

    log_audit_event(session, context, "CREATE_CLASS", f"class:{cid}", f"Name: {class_name}-{section}")

    return {
        "success": True,
        "class_id": cid,
        "class_name": class_name,
        "section": section,
        "grade_level": grade_level,
        "message": f"Class {class_name}-{section} created successfully."
    }


def create_parent_and_link(
    session: Session,
    context: UserContext,
    parent_name: str,
    student_id: str,
    phone: str = "",
    email: str = ""
) -> Dict[str, Any]:
    """Create a parent record and link them to a student. Authorized for principal."""
    if context.role != "principal":
        raise HTTPException(status_code=403, detail="Unauthorized: Only the principal can create parent records.")

    student = session.exec(select(Student).where(Student.id == student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student '{student_id}' not found.")

    # Create a non-login parent record
    pid = f"prt_{uuid.uuid4().hex[:8]}"
    uid = f"usr_{uuid.uuid4().hex[:8]}"

    # Create a user record for the parent (needed for FK)
    parent_user = User(
        id=uid,
        username=f"parent_{uuid.uuid4().hex[:6]}",
        full_name=parent_name.strip().title(),
        email=email or f"{parent_name.lower().replace(' ', '.')}@school.xyz",
        role="parent",
        is_active=True
    )
    session.add(parent_user)

    parent = Parent(id=pid, user_id=uid, name=parent_name.strip().title(), phone=phone, email=email)
    session.add(parent)

    link = ParentStudentLink(parent_id=pid, student_id=student_id)
    session.add(link)
    session.commit()

    log_audit_event(session, context, "CREATE_PARENT_LINK", f"parent:{pid}:student:{student_id}", f"Parent: {parent_name}")

    return {
        "success": True,
        "parent_id": pid,
        "parent_name": parent_name,
        "student_id": student_id,
        "student_name": student.name,
        "message": f"Parent '{parent_name}' added and linked to student '{student.name}'."
    }


def get_all_students(session: Session, context: UserContext) -> List[Dict[str, Any]]:
    """Return all students for school roster and records management."""
    students = session.exec(select(Student)).all()

    result = []
    for s in students:
        cls = session.exec(select(SchoolClass).where(SchoolClass.id == s.class_id)).first()
        result.append({
            "student_id": s.id,
            "student_name": s.name,
            "roll_number": s.roll_number,
            "class_id": s.class_id,
            "class_label": f"{cls.class_name}-{cls.section}" if cls else s.class_id,
        })
    return result


def get_all_classes(session: Session) -> List[Dict[str, Any]]:
    """Return all classes."""
    classes = session.exec(select(SchoolClass)).all()
    return [
        {"class_id": c.id, "class_name": c.class_name, "section": c.section, "grade_level": c.grade_level,
         "class_label": f"{c.class_name}-{c.section}"}
        for c in classes
    ]


def add_student_record(
    session: Session,
    context: UserContext,
    name: str,
    class_id: str = "cls_10a",
    roll_number: int = 25
) -> Dict[str, Any]:
    """Legacy wrapper — delegates to create_student."""
    return create_student(session, context, name, class_id, str(roll_number))


def remove_student_record(
    session: Session,
    context: UserContext,
    student_id: str,
    confirmed: bool = False
) -> Dict[str, Any]:
    if context.role not in ["teacher", "principal"]:
        raise HTTPException(status_code=403, detail="Unauthorized: Only teachers and principals can remove student records.")

    student = session.exec(select(Student).where(Student.id == student_id)).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student '{student_id}' not found.")

    if not confirmed:
        return {
            "success": False,
            "requires_confirmation": True,
            "student_id": student.id,
            "student_name": student.name,
            "confirmation_message": f"Are you sure you want to remove '{student.name}' ({student.id}) from the school roster?"
        }

    # Delete dependent attendance records and parent links
    att_records = session.exec(select(AttendanceRecord).where(AttendanceRecord.student_id == student.id)).all()
    for att in att_records:
        session.delete(att)

    p_links = session.exec(select(ParentStudentLink).where(ParentStudentLink.student_id == student.id)).all()
    for link in p_links:
        session.delete(link)

    student_name = student.name
    session.delete(student)
    session.commit()

    log_audit_event(session, context, "REMOVE_STUDENT", f"student:{student_id}", f"Removed student: {student_name}")
    return {
        "success": True,
        "student_id": student_id,
        "message": f"Student '{student_name}' removed from school roster."
    }
