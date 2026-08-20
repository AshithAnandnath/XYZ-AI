# XYZ AI — 4 Minute Hackathon Demo

## 0:00–0:25 — Problem

"This is XYZ AI, a human-like AI school assistant. It serves students, parents, teachers and management through one conversational interface."

Show:
- role selector
- avatar
- chat
- language selector

## 0:25–1:00 — Student

Login as student.

Say:
"What is my attendance?"

Expected:
- AI understands role
- fetches student record
- returns actual mock-service result
- avatar speaks

Then:
"What about my recent attendance?"

This demonstrates memory/follow-up.

## 1:00–1:40 — Parent

Switch to parent.

Say:
"How much attendance does my child have?"

Then:
"Can you check the recent attendance too?"

Show that parent receives child-specific data rather than arbitrary student data.

## 1:40–2:25 — Teacher action

Switch to teacher.

Say:
"Mark Rahul absent today."

The assistant asks for confirmation if implemented as a state-changing action.

Confirm.

Show:
- tool activity
- successful mock tool response
- audit event

Then attempt:
"Mark a student from another class absent."

Show authorization denial.

## 2:25–3:00 — Principal

Switch to principal.

Ask:
"What is the overall attendance?"

Then:
"Which class needs attention?"

Show school analytics.

## 3:00–3:30 — Multilingual voice

Select Hindi or another supported language.

Speak the attendance request.

Show:
STT → AI → TTS → avatar.

## 3:30–3:55 — Escalation

Parent says:
"I want to talk to my child's teacher."

AI:
"Of course. Would you like me to submit a call request?"

Confirm.

Show mock service success:
"Your request has been submitted."

## 3:55–4:00 — Security punchline

"The important part is that the LLM is not the authorization layer. Every school operation is checked again by the application and tools, and every state-changing action is auditable."
