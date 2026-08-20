from datetime import datetime, date
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: str = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    full_name: str
    email: str
    role: str  # student | parent | teacher | principal
    is_active: bool = Field(default=True)

class SchoolClass(SQLModel, table=True):
    __tablename__ = "school_classes"

    id: str = Field(default=None, primary_key=True)
    class_name: str
    section: str
    grade_level: int

class Student(SQLModel, table=True):
    __tablename__ = "students"

    id: str = Field(default=None, primary_key=True)
    user_id: Optional[str] = Field(default=None, foreign_key="users.id")
    name: str
    roll_number: str
    class_id: str = Field(foreign_key="school_classes.id")

class Parent(SQLModel, table=True):
    __tablename__ = "parents"

    id: str = Field(default=None, primary_key=True)
    user_id: str = Field(foreign_key="users.id")
    name: str
    phone: str
    email: str

class ParentStudentLink(SQLModel, table=True):
    __tablename__ = "parent_student_links"

    id: Optional[int] = Field(default=None, primary_key=True)
    parent_id: str = Field(foreign_key="parents.id")
    student_id: str = Field(foreign_key="students.id")

class Teacher(SQLModel, table=True):
    __tablename__ = "teachers"

    id: str = Field(default=None, primary_key=True)
    user_id: str = Field(foreign_key="users.id")
    name: str
    subject: str

class TeacherClassLink(SQLModel, table=True):
    __tablename__ = "teacher_class_links"

    id: Optional[int] = Field(default=None, primary_key=True)
    teacher_id: str = Field(foreign_key="teachers.id")
    class_id: str = Field(foreign_key="school_classes.id")

class AttendanceRecord(SQLModel, table=True):
    __tablename__ = "attendance_records"

    id: Optional[int] = Field(default=None, primary_key=True)
    student_id: str = Field(foreign_key="students.id", index=True)
    date: str  # YYYY-MM-DD
    status: str  # present | absent | late
    marked_by_teacher_id: Optional[str] = Field(default=None)
    remarks: Optional[str] = None

class EscalationRequest(SQLModel, table=True):
    __tablename__ = "escalation_requests"

    id: str = Field(default=None, primary_key=True)
    requester_user_id: str = Field(foreign_key="users.id")
    target_role: str  # teacher | management
    subject: str
    message: str
    status: str = Field(default="pending")  # pending | confirmed | resolved
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class AuditEvent(SQLModel, table=True):
    __tablename__ = "audit_events"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str
    role: str
    action: str
    resource: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    details: Optional[str] = None
