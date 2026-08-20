# XYZ AI — User & Persona Guide

This guide outlines how to interact with **XYZ AI** across all four supported personas, multilingual switching, voice input/output, and human escalation.

---

## 🎭 Role Personas & Features

XYZ AI provides four distinct user roles, each with server-side authorization boundaries and persona-specific AI behavior:

### 1. Student Portal (`student.demo`)
- **Persona Style**: Friendly, supportive academic assistant.
- **Capabilities**:
  - View personal attendance summary ("What is my attendance?")
  - Query recent absent dates ("Which classes did I miss last month?")
  - Ask academic questions and general school schedule guidance.
- **Access Boundary**: Strictly scoped to the authenticated student's own records.

### 2. Parent Portal (`parent.demo`)
- **Persona Style**: Caring, patient, and clear parent support partner.
- **Capabilities**:
  - Query child's attendance ("How much attendance does my child have?")
  - Review detailed child attendance history.
  - Escalate to teacher/management if concerned about child progress.
- **Access Boundary**: Strictly scoped to authorized children linked to the parent.

### 3. Teacher Portal (`teacher.demo`)
- **Persona Style**: Professional teaching assistant and class administrator.
- **Capabilities**:
  - View class attendance breakdown ("Show attendance for Class 10-A").
  - Mark student attendance ("Mark Rahul absent today" or "Mark Aarav present today").
  - Manage class roster and verify student records.
- **Access Boundary**: School-wide student visibility with mandatory confirmation cards for state modifications.

### 4. Principal / School Management (`principal.demo`)
- **Persona Style**: Executive management assistant and analytics partner.
- **Capabilities**:
  - View school-wide attendance metrics ("What is the overall school attendance?").
  - Identify low-attendance classes ("Which class has the lowest attendance?").
  - Access system audit logs and escalation queues.
- **Access Boundary**: Full school-wide analytics and management overview.

---

## 🌐 Multilingual Conversation

XYZ AI supports **11 official Indian languages**:
1. **English** (`en-IN`)
2. **Hindi** (`hi-IN`)
3. **Tamil** (`ta-IN`)
4. **Telugu** (`te-IN`)
5. **Marathi** (`mr-IN`)
6. **Bengali** (`bn-IN`)
7. **Gujarati** (`gu-IN`)
8. **Punjabi** (`pa-IN`)
9. **Kannada** (`kn-IN`)
10. **Malayalam** (`ml-IN`)
11. **Urdu** (`ur-IN`)

### How to Switch Languages:
1. Click the **Language Selector** dropdown in the top header.
2. Select your desired language.
3. All AI text responses, UI greetings, and TTS voice playback will automatically respond in the selected language.

---

## 🎙️ Voice & 3D Avatar Interaction

- **Voice Input**: Click the **Microphone Button** in the chat footer to dictate your query in real-time. Browser Web Speech API or server STT will transcribe your voice.
- **Voice Output**: Click the **Speaker Toggle** to enable natural audio responses. The AI assistant synthesizes speech using Google TTS / Sarvam TTS.
- **3D VRM Avatar**:
  - Displays real-time **Idle**, **Listening**, **Thinking**, and **Speaking** states.
  - Features real-time **lip synchronization** driven by audio amplitude and viseme blending.

---

## 📞 Human Escalation Workflow

If you request human intervention or ask to talk to school staff:
1. The assistant detects escalation intent (e.g., *"I want to talk to my child's teacher"*).
2. The assistant displays an **Interactive Confirmation Card**.
3. Upon clicking **Confirm Request**, the system invokes the server-side mock escalation tool.
4. Only upon tool confirmation will the assistant state that the request was successfully lodged.
