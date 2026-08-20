# XYZ AI — API Reference & REST Specifications

All backend REST endpoints are served by FastAPI at `http://127.0.0.1:8000`.

---

## 🔐 1. Authentication & Session

### `GET /api/session/me`
Retrieves authenticated user details and active authorization scope.

**Headers**:
- `X-Demo-User`: `student.demo` | `parent.demo` | `teacher.demo` | `principal.demo`

**Response (`200 OK`)**:
```json
{
  "user_id": "usr_student_demo",
  "username": "student.demo",
  "role": "student",
  "full_name": "Rahul Sharma",
  "allowed_student_ids": ["std_rahul"],
  "allowed_class_ids": ["cls_10a"]
}
```

---

## 💬 2. Conversational Chat API

### `POST /api/chat`
Main conversational endpoint processing text queries, extracting intent, validating policies, and executing mock tools.

**Request**:
```json
{
  "conversation_id": "conv_123456789",
  "message": "What is my attendance percentage?",
  "language": "en-IN"
}
```

**Response (`200 OK`)**:
```json
{
  "conversation_id": "conv_123456789",
  "response": "Your overall attendance is 91.2% across 100 school days (91 days present, 9 days absent).",
  "intent": "GET_ATTENDANCE",
  "entities": { "student_name": null },
  "language": "en-IN",
  "card": {
    "type": "attendance_summary",
    "title": "Attendance Report",
    "description": "Rahul Sharma (Roll: 10A01)",
    "payload": {
      "percentage": 91.2,
      "total_days": 100,
      "present_days": 91,
      "absent_days": 9
    }
  }
}
```

---

## 🎙️ 3. Voice APIs

### `POST /api/voice/synthesize`
Synthesizes speech audio from text using Google TTS or Sarvam.

**Request**:
```json
{
  "text": "Your child's attendance is 91.2%.",
  "language": "en-IN",
  "voice": "en-IN-Standard-A"
}
```

**Response (`200 OK`)**:
```json
{
  "audio_base64": "UklGRi...",
  "format": "audio/mp3"
}
```

---

## 🛠️ 4. Tool Execution & Data Management APIs

### `GET /api/students`
Retrieves student list for administration.

### `POST /api/students`
Adds a new student record to the school database.

### `DELETE /api/students/{student_id}`
Deletes a student record and associated attendance history.

---

## 🚨 5. Error Responses

| HTTP Status | Error Type | Cause |
|-------------|------------|-------|
| `400 Bad Request` | `INVALID_INPUT` | Missing or malformed parameters. |
| `401 Unauthorized` | `UNAUTHENTICATED` | Missing user session headers. |
| `403 Forbidden` | `PERMISSION_DENIED` | Role boundary violation. |
| `500 Internal Error` | `SERVER_ERROR` | Sanitized backend failure message. |
