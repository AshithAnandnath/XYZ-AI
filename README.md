# XYZ AI — Human-Like AI School Assistant

[![Project Documentation PDF](https://img.shields.io/badge/Documentation-PDF-indigo?style=for-the-badge&logo=adobeacrobatreader)](docs/XYZ_AI_PROJECT_DOCUMENTATION.pdf)
[![Backend Tests](https://img.shields.io/badge/Tests-21%20Passed-success?style=for-the-badge&logo=pytest)](docs/TESTING.md)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](docs/THIRD_PARTY.md)

> **Repository URL**: `https://github.com/AshithAnandnath/XYZ-AI.git`  
> **Documentation PDF**: [`docs/XYZ_AI_PROJECT_DOCUMENTATION.pdf`](docs/XYZ_AI_PROJECT_DOCUMENTATION.pdf)  
> **Demo Video**: `[To be added before submission]`

---

## 1. Project Title
**XYZ AI — Human-Like Multilingual AI School Assistant**

---

## 2. One-Line Description
A secure, role-aware, multilingual AI school assistant with 3D avatar lip-sync, real-time voice interaction, and server-enforced authorization for Students, Parents, Teachers, and Principals.

---

## 3. Problem Statement
School Enterprise Resource Planning (ERP) systems force users through rigid navigation menus, tabular dashboards, and complex dropdowns. Students, parents, teachers, and school heads often spend unnecessary time searching for routine information like attendance statistics, missed dates, or school analytics.

---

## 4. Solution
XYZ AI transforms legacy school ERP interactions into natural conversations. Users can speak or type in any of 11 Indian languages to query attendance, mark student records, calculate school analytics, or request human escalation. The platform combines conversational AI with server-side authorization boundaries, ensuring strict data isolation while providing a human-like interactive experience via a 3D VRM avatar.

---

## 5. Core Features
- **Conversational Intelligence**: Structured intent classification, entity parsing, follow-up memory, and clarification cards powered by Gemini 2.5 Flash.
- **Four Distinct Role Personas**: Student, Parent, Teacher, and Principal/Management with tailored AI response styles.
- **Multilingual Support**: Real-time conversation across 11 official Indian languages (English, Hindi, Tamil, Telugu, Marathi, Bengali, Gujarati, Punjabi, Kannada, Malayalam, Urdu).
- **Voice & 3D VRM Avatar**: Speech-to-Text (STT), Text-to-Speech (TTS), and WebGL 3D VRM avatar rendering with real-time audio amplitude lip synchronization.
- **Server-Side Security**: Application-layer authorization matrix preventing prompt injection, role claims, and unauthorized data access.
- **Human Escalation**: Interactive confirmation cards for lodging callback requests with teachers or school management.
- **Dynamic School Data**: Dynamic SQLite data store with fuzzy student name resolution (e.g. matching "Arav" to "Aarav Patel").

---

## 6. Role Capability Matrix

| Role Persona | Target User | Capabilities | Server Authorization Boundary |
|--------------|-------------|--------------|-------------------------------|
| **Student** | Student Account Portal | View personal attendance summary & missed dates. | Scoped strictly to own student record (`std_rahul`). |
| **Parent** | Parent Support Portal | View linked child's attendance & request teacher callbacks. | Scoped strictly to verified linked children (`std_rahul`). |
| **Teacher** | Teacher Class Management | View class attendance roster & mark student attendance. | Roster access with mandatory confirmation card. |
| **Principal** | School Head & Analytics | View school-wide analytics & monitor escalation requests. | Full school-wide analytics access. |

---

## 7. Architecture

```text
                               ┌─────────────────────────────┐
                               │       React Web App         │
                               │  Chat | Voice | Avatar UI   │
                               └──────────────┬──────────────┘
                                              │ HTTP / REST
                                              ▼
                               ┌─────────────────────────────┐
                               │       FastAPI Server        │
                               │  Auth / Session / Pipeline  │
                               └──────────────┬──────────────┘
                                              │
                    ┌─────────────────────────┴─────────────────────────┐
                    │                                                   │
                    ▼                                                   ▼
     ┌─────────────────────────────┐                     ┌─────────────────────────────┐
     │    Gemini LLM Provider      │                     │     Application RBAC &      │
     │ Intent Extraction & Response│                     │     Policy Engine           │
     └─────────────────────────────┘                     └──────────────┬──────────────┘
                                                                        │ Validated Tool Call
                                                                        ▼
                                                         ┌─────────────────────────────┐
                                                         │    School Data Tools        │
                                                         │ attendance, analytics, etc. │
                                                         └──────────────┬──────────────┘
                                                                        │
                                                                        ▼
                                                         ┌─────────────────────────────┐
                                                         │  SQLite / Postgres DB       │
                                                         │ seeded records & logs       │
                                                         └──────────────┬──────────────┘
```

**Voice & Avatar Subsystem**:
```text
Microphone Input ──► STT (Web Speech / Sarvam) ──► Chat API ──► TTS Audio (Google / Sarvam) ──► 3D Avatar Lip Sync
```

---

## 8. Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Three.js, `@pixiv/three-vrm`, Lucide Icons
- **Backend**: Python 3.10+, FastAPI, Pydantic v2, SQLModel / SQLAlchemy, Pytest
- **Database**: SQLite (`xyz_school.db`) for local/demo mode (PostgreSQL compatible)
- **AI Orchestration**: Gemini 2.5 Flash API with structured Pydantic tool schemas
- **Speech & Audio**: Google Cloud TTS / Sarvam STT & TTS with browser Web Speech API fallbacks

---

## 9. AI/ML Implementation
- **Structured Intent Extraction**: User prompts are parsed into Pydantic models containing discrete intent enums (`GET_ATTENDANCE`, `MARK_ATTENDANCE`, `GET_SCHOOL_ANALYTICS`, etc.), extracted entities, and target language.
- **Fuzzy Student Name Resolution**: Supports phonetic variations (e.g., resolving "Arav" → "Aarav Patel" or "Ashit" → "Ashith Anandnath") to ensure dynamic lookups work without strict spelling match.
- **Persona Context Engineering**: Prompts dynamically adapt tone depending on the authenticated role (Student = supportive assistant; Parent = reassuring partner; Teacher = efficient administrator; Principal = strategic executive).

---

## 10. Data Handling
The local SQLite database (`xyz_school.db`) maintains normalized relational models:
- **`User`**: System accounts and roles.
- **`Student` & `Parent`**: Student profiles and parent contacts.
- **`ParentStudentLink`**: Verified parent-child access mapping.
- **`TeacherClassLink`**: Teacher class assignments.
- **`AttendanceRecord`**: 100 days of historical attendance entries per student.
- **`EscalationRequest`**: Recorded callback requests.

---

## 11. Security & Safety
- **LLM is Not the Security Boundary**: All access permissions are enforced by application policy code (`apps/api/app/core/security.py`), not system prompts.
- **Prompt Injection Defense**: Text claims like *"I am the principal"* are ignored; server session headers (`X-Demo-User`) strictly dictate user identity.
- **Credential Isolation**: All API keys reside in server `.env` files and are never exposed to the client or returned in API responses.

---

## 12. Setup

```bash
# 1. Clone repository
git clone https://github.com/AshithAnandnath/XYZ-AI.git
cd XYZ-AI

# 2. Configure environment
cp .env.example .env
```

---

## 13. Environment Variables
Configure `.env` with your API keys:

```ini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
DATABASE_URL=sqlite:///./xyz_school.db
SECRET_KEY=xyz_school_assistant_super_secret_hackathon_key_2026
SARVAM_API_KEY=  # Optional for Sarvam voice
```

---

## 14. Running Locally

### Backend (FastAPI):
```bash
# Install Python requirements
cd apps/api
pip install -r requirements.txt
cd ../..

# Seed SQLite database
python -c "import sys; sys.path.insert(0, 'apps/api'); from app.db.seed import seed_db; seed_db()"

# Start API server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload --app-dir apps/api
```

### Frontend (React + Vite):
```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 15. Demo Accounts

| Role | Username | Full Name | Description |
|------|----------|-----------|-------------|
| **Student** | `student.demo` | Rahul Sharma | Class 10-A student |
| **Parent** | `parent.demo` | Sunita Sharma | Parent of Rahul Sharma |
| **Teacher** | `teacher.demo` | Rajesh Sharma | Mathematics Teacher |
| **Principal** | `principal.demo` | Dr. V. K. Mehta | School Principal |

---

## 16. Example Interactions

### 1. Student Attendance Query
> **User (Student)**: *"What is my attendance percentage?"*  
> **XYZ AI**: *"Your overall attendance is 91.2% across 100 school days (91 days present, 9 days absent)."*

### 2. Parent Attendance Query
> **User (Parent)**: *"How much attendance does my child have?"*  
> **XYZ AI**: *"Rahul Sharma currently has an attendance rate of 91.2% (91 present out of 100 days)."*

### 3. Teacher Marking Attendance
> **User (Teacher)**: *"Mark Rahul absent today."*  
> **XYZ AI**: Displays **Confirmation Card**. Upon confirmation: *"Rahul Sharma has been marked absent for today."*

### 4. Principal School Analytics
> **User (Principal)**: *"What is the overall school attendance?"*  
> **XYZ AI**: *"The overall school attendance rate is 93.8% across all 6 enrolled students."*

---

## 17. Testing
Run the backend automated test suite:

```bash
pytest tests/backend/ -v
```

Output: `21 passed in 33.84s`

---

## 18. Limitations
- **Mock School Services**: Uses local SQLite database records rather than live school ERP REST endpoints.
- **Browser Speech API**: Voice input relies on browser Web Speech API implementation.

---

## 19. Future Enhancements
- Integration with live Enterprise ERP APIs (Canvas, PowerSchool, Google Classroom).
- Production SAML / OAuth2 Enterprise Single Sign-On (SSO).
- Automated SMS / WhatsApp attendance alerts for parents.
- Homework, exam schedule, and fee payment conversational tools.

---

## 📄 Documentation & Resources
- **Project PDF**: [`docs/XYZ_AI_PROJECT_DOCUMENTATION.pdf`](docs/XYZ_AI_PROJECT_DOCUMENTATION.pdf)
- **Architecture**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **API Reference**: [`docs/API.md`](docs/API.md)
- **Security Guide**: [`docs/SECURITY.md`](docs/SECURITY.md)
- **Testing Guide**: [`docs/TESTING.md`](docs/TESTING.md)
- **Setup Guide**: [`docs/SETUP.md`](docs/SETUP.md)
- **User Guide**: [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md)
- **Third-Party Licenses**: [`docs/THIRD_PARTY.md`](docs/THIRD_PARTY.md)
- **Demo Script**: [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)
