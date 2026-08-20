from datetime import date, timedelta
from sqlmodel import Session, select
from app.db.database import engine
from app.db.models import (
    User, SchoolClass, Student, Parent, ParentStudentLink,
    Teacher, TeacherClassLink, AttendanceRecord
)

def seed_db():
    with Session(engine) as session:
        # Check if students are already fully seeded
        existing_students = session.exec(select(Student)).all()
        existing_student_ids = {s.id for s in existing_students}
        if "std_aarav" in existing_student_ids and "std_ashith" in existing_student_ids:
            return

        print("Seeding database with updated student records...")

        # 1. Users
        users = [
            User(id="usr_student_demo", username="student.demo", full_name="Rahul Sharma", email="rahul.student@school.xyz", role="student"),
            User(id="usr_parent_demo", username="parent.demo", full_name="Sunita Sharma", email="sunita.parent@school.xyz", role="parent"),
            User(id="usr_teacher_demo", username="teacher.demo", full_name="Rajesh Sharma", email="rajesh.teacher@school.xyz", role="teacher"),
            User(id="usr_principal_demo", username="principal.demo", full_name="Dr. V. K. Mehta", email="principal@school.xyz", role="principal"),
        ]
        for u in users:
            if not session.get(User, u.id):
                session.add(u)

        # 2. Classes
        classes = [
            SchoolClass(id="cls_10a", class_name="Class 10", section="A", grade_level=10),
            SchoolClass(id="cls_10b", class_name="Class 10", section="B", grade_level=10),
        ]
        for c in classes:
            if not session.get(SchoolClass, c.id):
                session.add(c)

        # 3. Students
        students = [
            Student(id="std_rahul", user_id="usr_student_demo", name="Rahul Sharma", roll_number="10A01", class_id="cls_10a"),
            Student(id="std_priya", user_id=None, name="Priya Verma", roll_number="10A02", class_id="cls_10a"),
            Student(id="std_amit", user_id=None, name="Amit Patel", roll_number="10B01", class_id="cls_10b"),
            Student(id="std_sneha", user_id=None, name="Sneha Reddy", roll_number="10B02", class_id="cls_10b"),
            Student(id="std_aarav", user_id=None, name="Aarav Patel", roll_number="10B03", class_id="cls_10b"),
            Student(id="std_ashith", user_id=None, name="Ashith Anandnath", roll_number="10B04", class_id="cls_10b"),
        ]
        for s in students:
            if not session.get(Student, s.id):
                session.add(s)

        # 4. Parents
        parents = [
            Parent(id="prt_parent_rahul", user_id="usr_parent_demo", name="Sunita Sharma", phone="+919876543210", email="sunita.parent@school.xyz")
        ]
        for p in parents:
            if not session.get(Parent, p.id):
                session.add(p)

        # 5. Parent-Student Links
        links = [
            ParentStudentLink(parent_id="prt_parent_rahul", student_id="std_rahul")
        ]
        for l in links:
            existing_link = session.exec(
                select(ParentStudentLink).where(ParentStudentLink.parent_id == l.parent_id, ParentStudentLink.student_id == l.student_id)
            ).first()
            if not existing_link:
                session.add(l)

        # 6. Teachers & Teacher-Class Links
        teachers = [
            Teacher(id="tch_sharma", user_id="usr_teacher_demo", name="Rajesh Sharma", subject="Mathematics")
        ]
        for t in teachers:
            if not session.get(Teacher, t.id):
                session.add(t)

        teacher_links = [
            TeacherClassLink(teacher_id="tch_sharma", class_id="cls_10a")
        ]
        for tl in teacher_links:
            existing_tl = session.exec(
                select(TeacherClassLink).where(TeacherClassLink.teacher_id == tl.teacher_id, TeacherClassLink.class_id == tl.class_id)
            ).first()
            if not existing_tl:
                session.add(tl)

        session.commit()

        # 7. Attendance Records (generate last 100 school days)
        base_date = date.today() - timedelta(days=130)
        school_days = []
        current = base_date
        while len(school_days) < 100:
            if current.weekday() < 5:  # Monday to Friday
                school_days.append(current.isoformat())
            current += timedelta(days=1)

        attendance_batch = []
        for idx, day_str in enumerate(school_days):
            # Rahul: absent on index 10, 25, 40, 55, 70, 85
            rahul_status = "absent" if idx in [10, 25, 33, 40, 55, 68, 70, 85, 92] else "present"
            attendance_batch.append(AttendanceRecord(student_id="std_rahul", date=day_str, status=rahul_status, marked_by_teacher_id="tch_sharma"))

            # Priya
            priya_status = "absent" if idx % 4 == 0 or idx in [98, 99] else "present"
            attendance_batch.append(AttendanceRecord(student_id="std_priya", date=day_str, status=priya_status, marked_by_teacher_id="tch_sharma"))

            # Amit
            amit_status = "absent" if idx in [15, 35, 55, 75, 95] else "present"
            attendance_batch.append(AttendanceRecord(student_id="std_amit", date=day_str, status=amit_status, marked_by_teacher_id="tch_sharma"))

            # Sneha
            sneha_status = "absent" if idx in [4, 12, 20, 28, 36, 44, 52, 60, 68, 76, 84, 92] else "present"
            attendance_batch.append(AttendanceRecord(student_id="std_sneha", date=day_str, status=sneha_status, marked_by_teacher_id="tch_sharma"))

            # Aarav: 92% attendance (8 absent days out of 100)
            aarav_status = "absent" if idx in [7, 19, 31, 43, 58, 71, 83, 94] else "present"
            attendance_batch.append(AttendanceRecord(student_id="std_aarav", date=day_str, status=aarav_status, marked_by_teacher_id="tch_sharma"))

            # Ashith: 94% attendance (6 absent days out of 100)
            ashith_status = "absent" if idx in [11, 27, 48, 63, 79, 91] else "present"
            attendance_batch.append(AttendanceRecord(student_id="std_ashith", date=day_str, status=ashith_status, marked_by_teacher_id="tch_sharma"))

        session.add_all(attendance_batch)
        session.commit()
        print("Database seed complete.")
