# XYZ AI — Technical Architecture Specification

## 1. System Overview

**XYZ AI** is built on a clean split between **language intelligence** and **application enforcement**:

```text
                               ┌─────────────────────────────┐
                               │       React Web App         │
                               │  Chat | Voice | Avatar UI   │
                               └──────────────┬──────────────┘
                                              │ HTTP / JSON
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
                                                         └─────────────────────────────┘
```

---

## 2. Conversation & Execution Flow

```text
User Message / Voice
        │
        ▼
Input Normalization & Language Selection
        │
        ▼
Structured Intent & Entity Extraction (Gemini 2.5 Flash)
        │
        ▼
Role & Scope Verification (Server-Side Security Layer)
        │
   ┌────┴───────────────────────────┐
   │                                │
[Policy Pass]                 [Policy Violation]
   │                                │
   ▼                                ▼
Execute Validated School Tool   Generate Refusal Response
   │
   ▼
Natural Language Response Generation (in selected language)
   │
   ├──────────────────────────────┐
   ▼                              ▼
Return JSON to Frontend    Synthesize Audio (Google / Sarvam TTS)
                                  │
                                  ▼
                          Drive Avatar Lip Sync
```

---

## 3. Key Components

### 3.1 LLM Intelligence Layer (`apps/api/app/ai/pipeline.py`)
- **Intent Classifier**: Maps natural language into discrete intent enums:
  - `GET_ATTENDANCE`
  - `GET_RECENT_ATTENDANCE`
  - `MARK_ATTENDANCE`
  - `GET_CLASS_ATTENDANCE`
  - `GET_SCHOOL_ANALYTICS`
  - `ESCALATE_TEACHER`
  - `ESCALATE_MANAGEMENT`
- **Fuzzy Student Resolver**: Supports phonetic variations (e.g. matching "Arav" to "Aarav Patel" or "Ashit" to "Ashith Anandnath").

### 3.2 Security & Authorization Layer (`apps/api/app/core/security.py`)
- **Header-Based Demo Authentication**: Looks up user records based on `X-Demo-User` header.
- **Server-Side Authorization**: Enforces strict boundaries regardless of LLM claims.
  - **Student**: Scoped to own ID (`std_rahul`).
  - **Parent**: Scoped to linked child IDs (`prt_parent_rahul` → `std_rahul`).
  - **Teacher**: Access to student rosters with confirmation cards for state mutations.
  - **Principal**: School-wide analytics and escalation management.

### 3.3 Voice & Avatar Pipeline (`apps/web/src/components/Avatar.tsx`)
- **STT**: Web Speech API / Sarvam STT.
- **TTS**: Server-side Google TTS / Sarvam TTS returning base64 PCM/MP3 audio.
- **Avatar Engine**: `@pixiv/three-vrm` with real-time lip synchronization using web audio API frequency analysis and VRM expression blendshapes (`aa`, `ih`, `ou`, `ee`, `oh`).
