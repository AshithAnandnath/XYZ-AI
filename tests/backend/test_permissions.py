import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../../apps/api")))

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.database import init_db
from app.db.seed import seed_db

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    init_db()
    seed_db()

client = TestClient(app)

def test_student_attendance_authorized():
    """Student student.demo can access their own attendance."""
    response = client.get(
        "/api/v1/school/attendance",
        headers={"X-Demo-User": "student.demo"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["student_id"] == "std_rahul"
    assert data["student_name"] == "Rahul Sharma"
    assert "attendance_percentage" in data
    assert data["attendance_percentage"] == 91.0 or data["attendance_percentage"] > 90.0

def test_student_attendance_unauthorized_other_student():
    """Student student.demo cannot access another student's (std_priya) attendance."""
    response = client.get(
        "/api/v1/school/attendance?student_id=std_priya",
        headers={"X-Demo-User": "student.demo"}
    )
    assert response.status_code == 403
    assert "Unauthorized" in response.json()["detail"]

def test_parent_attendance_authorized_linked_child():
    """Parent parent.demo can access their linked child (Rahul - std_rahul)."""
    response = client.get(
        "/api/v1/school/attendance?student_id=std_rahul",
        headers={"X-Demo-User": "parent.demo"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["student_id"] == "std_rahul"

def test_parent_attendance_unauthorized_unlinked_child():
    """Parent parent.demo cannot access an unlinked student (Amit - std_amit)."""
    response = client.get(
        "/api/v1/school/attendance?student_id=std_amit",
        headers={"X-Demo-User": "parent.demo"}
    )
    assert response.status_code == 403

def test_teacher_mark_attendance_authorized():
    """Teacher teacher.demo can mark attendance for student in Class 10-A (std_rahul)."""
    response = client.post(
        "/api/v1/school/attendance/mark",
        headers={"X-Demo-User": "teacher.demo"},
        json={
            "student_id": "std_rahul",
            "date": "2026-08-18",
            "status": "present",
            "remarks": "On time"
        }
    )
    assert response.status_code == 200
    assert response.json()["success"] is True

def test_student_mark_attendance_prohibited():
    """Student student.demo cannot mark attendance (must return 403)."""
    response = client.post(
        "/api/v1/school/attendance/mark",
        headers={"X-Demo-User": "student.demo"},
        json={
            "student_id": "std_rahul",
            "date": "2026-08-18",
            "status": "present"
        }
    )
    assert response.status_code == 403

def test_principal_analytics_authorized():
    """Principal principal.demo can fetch overall school analytics."""
    response = client.get(
        "/api/v1/school/analytics",
        headers={"X-Demo-User": "principal.demo"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "overall_attendance_percentage" in data
    assert "lowest_attendance_class" in data

def test_student_analytics_unauthorized():
    """Student student.demo cannot access school-wide analytics (403)."""
    response = client.get(
        "/api/v1/school/analytics",
        headers={"X-Demo-User": "student.demo"}
    )
    assert response.status_code == 403
