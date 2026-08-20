"""
Tests for Dynamic School Operations, Entity Resolution, and CRUD endpoints.

Ensures the system operates dynamically on database records and is NOT bound to
hardcoded seed names.
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../apps/api")))

import pytest
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool

from app.db.models import (
    User, SchoolClass, Student, Parent, ParentStudentLink,
    Teacher, TeacherClassLink, AttendanceRecord
)
from app.core.security import get_user_context_by_username
from app.services.school_service import (
    search_students, resolve_student_from_name, create_student,
    create_class, get_student_attendance, mark_attendance, get_school_attendance_analytics
)


@pytest.fixture(name="session")
def session_fixture():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        u_principal = User(id="usr_p", username="principal.test", full_name="Principal Test", email="p@school.com", role="principal")
        u_teacher = User(id="usr_t", username="teacher.test", full_name="Teacher Test", email="t@school.com", role="teacher")
        c1 = SchoolClass(id="cls_8b", class_name="Class 8", section="B", grade_level=8)
        c2 = SchoolClass(id="cls_9c", class_name="Class 9", section="C", grade_level=9)

        session.add_all([u_principal, u_teacher, c1, c2])
        session.commit()

        t1 = Teacher(id="tch_test", user_id="usr_t", name="Teacher Test", subject="Science")
        session.add(t1)
        session.commit()

        tl1 = TeacherClassLink(teacher_id="tch_test", class_id="cls_8b")
        session.add(tl1)
        session.commit()

        yield session


def test_create_and_query_arbitrary_student(session: Session):
    """Test 1: System can add arbitrary new student 'Aarav Menon' and query their attendance."""
    ctx_teacher = get_user_context_by_username("teacher.test", session)

    # 1. Create student
    res = create_student(
        session=session, context=ctx_teacher,
        name="Aarav Menon", class_id="cls_8b", roll_number="8B01"
    )
    assert res["success"] is True
    student_id = res["student_id"]

    # Re-fetch context so allowed_student_ids includes newly enrolled student
    ctx_teacher = get_user_context_by_username("teacher.test", session)

    # 2. Mark attendance
    mark_res = mark_attendance(
        session=session, context=ctx_teacher,
        student_id=student_id, date_str="2026-08-20", status="present"
    )
    assert mark_res["success"] is True

    # 3. Query attendance
    att_res = get_student_attendance(session, ctx_teacher, student_id)
    assert att_res["student_name"] == "Aarav Menon"
    assert att_res["total_days"] == 1
    assert att_res["attendance_percentage"] == 100.0


def test_name_based_student_search(session: Session):
    """Test 2: Search students by name (fuzzy match)."""
    ctx_principal = get_user_context_by_username("principal.test", session)

    create_student(session, ctx_principal, "Fatima Ahmed", "cls_9c", "9C01")
    create_student(session, ctx_principal, "Fatima Khan", "cls_9c", "9C02")

    matches = search_students(session, ctx_principal, "Fatima")
    assert len(matches) == 2
    names = [m["student_name"] for m in matches]
    assert "Fatima Ahmed" in names
    assert "Fatima Khan" in names


def test_name_resolution_ambiguous_and_missing(session: Session):
    """Test 3: Entity resolution returns clarification for ambiguous or missing students."""
    ctx_principal = get_user_context_by_username("principal.test", session)

    # Missing student
    missing_res = resolve_student_from_name(session, ctx_principal, "NonExistentName")
    assert missing_res["resolved"] is False
    assert missing_res["not_found"] is True
    assert "couldn't find" in missing_res["clarification_needed"]

    # Ambiguous student
    create_student(session, ctx_principal, "Arjun Kumar", "cls_8b", "8B05")
    create_student(session, ctx_principal, "Arjun Kumar", "cls_9c", "9C05")

    ambig_res = resolve_student_from_name(session, ctx_principal, "Arjun")
    assert ambig_res["resolved"] is False
    assert ambig_res["ambiguous"] is True
    assert "found 2 students" in ambig_res["clarification_needed"]


def test_dynamic_analytics_calculation(session: Session):
    """Test 4: Principal analytics are dynamically calculated from live database records."""
    ctx_principal = get_user_context_by_username("principal.test", session)

    s1 = create_student(session, ctx_principal, "Student One", "cls_8b", "8B10")["student_id"]
    s2 = create_student(session, ctx_principal, "Student Two", "cls_9c", "9C10")["student_id"]

    # Mark s1 present, s2 absent
    mark_attendance(session, ctx_principal, s1, "2026-08-20", "present")
    mark_attendance(session, ctx_principal, s2, "2026-08-20", "absent")

    analytics = get_school_attendance_analytics(session, ctx_principal)
    assert analytics["overall_attendance_percentage"] == 50.0
    assert analytics["total_records_analyzed"] == 2
