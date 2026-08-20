# XYZ AI — Third-Party Software & Asset Licensing

This document details third-party libraries, external APIs, and digital assets utilized by **XYZ AI**, along with their respective licensing and attribution.

---

## 🤖 AI Models & Services

| Technology | Provider | License / Terms | Usage in XYZ AI |
|------------|----------|-----------------|-----------------|
| **Gemini 2.5 Flash** | Google Cloud / AI Studio | Google Terms of Service | Primary LLM for intent extraction, tool calling, and natural language response generation. |
| **Google Cloud Text-to-Speech** | Google Cloud | Google Cloud API Terms | Multilingual speech synthesis for 11 languages. |
| **Web Speech API / Sarvam STT** | Browser Native / Sarvam AI | W3C Standard / Commercial API | Speech-to-Text transcription provider with local fallback. |

---

## 🎨 Frontend & 3D Avatar Rendering

| Component | Library / Asset | License | Description |
|-----------|-----------------|---------|-------------|
| **React** | Meta | MIT | Core UI framework. |
| **Vite** | Evan You & Vite Contributors | MIT | Frontend build tool and development server. |
| **Tailwind CSS** | Tailwind Labs | MIT | Utility-first CSS styling framework. |
| **Three.js** | Ricardo Cabello (mrdoob) | MIT | 3D WebGL rendering engine. |
| **@pixiv/three-vrm** | Pixiv Inc. | MIT | VRM 3D avatar loading and blendshape expression controller. |
| **VRM Avatar Asset** | Open-source VRM Sample | CC0 1.0 Universal (Public Domain) | 3D school assistant avatar model (`/public/avatars/avatar.vrm`). |
| **Lucide Icons** | Lucide Contributors | ISC / MIT | Modern accessible icon library. |

---

## 🐍 Backend & Database Infrastructure

| Software | Author / Maintainer | License | Description |
|----------|---------------------|---------|-------------|
| **FastAPI** | Sebastián Ramírez | MIT | Async Web API framework for Python. |
| **Pydantic** | Samuel Colvin | MIT | Data validation and structured output parsing. |
| **SQLModel / SQLAlchemy** | Tiangolo & Mike Bayer | MIT | Object-relational mapping (ORM) layer. |
| **SQLite** | D. Richard Hipp | Public Domain | Embedded local database for zero-config demo execution. |
| **Pytest** | Holger Krekel & Pytest Developers | MIT | Test suite runner and security assertion framework. |

---

## 🛡️ Originality & Attribution Statement

- **Original Application Logic**: All system prompt engineering, server-side RBAC policy validation, deterministic state transitions, fuzzy student matching, multilingual localization dictionary, and custom React components were developed originally for **XYZ AI**.
- **Third-Party Dependencies**: Open-source libraries listed above are used strictly within their respective permissive license terms.
