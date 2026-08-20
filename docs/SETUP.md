# XYZ AI — Setup & Local Execution Guide

This guide provides step-by-step instructions to set up, configure, and run **XYZ AI – Human-Like AI School Assistant** locally or via Docker.

---

## 📋 Prerequisites

Before starting, ensure you have the following installed:
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Python**: v3.10.0 or higher
- **Git**: v2.30.0 or higher
- **Docker & Docker Compose** *(optional, for containerized run)*

---

## 🚀 Quick Start (Local Development)

### 1. Clone Repository & Setup Environment

```bash
git clone https://github.com/AshithAnandnath/XYZ-AI.git
cd XYZ-AI

# Create local environment configuration
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` and fill in your API keys (Gemini API key is required for LLM intelligence and default Google TTS/STT):

```ini
# Core LLM API Key (Google Gemini 2.5 Flash)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash

# Database configuration
DATABASE_URL=sqlite:///./xyz_school.db

# Server Secret Key
SECRET_KEY=xyz_school_assistant_super_secret_hackathon_key_2026

# Optional: Sarvam AI Key (if using Sarvam for STT/TTS)
SARVAM_API_KEY=
```

---

## 🐍 Backend Setup (FastAPI)

### 1. Install Backend Dependencies

Navigate to the `apps/api` folder and install Python requirements:

```bash
cd apps/api
pip install -r requirements.txt
cd ../..
```

### 2. Seed SQLite Database

Seed deterministic mock school records (students, parents, teachers, attendance logs):

```bash
python -c "import sys; sys.path.insert(0, 'apps/api'); from app.db.seed import seed_db; seed_db()"
```

### 3. Run FastAPI Backend Server

Start the backend server on `http://127.0.0.1:8000`:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload --app-dir apps/api
```

---

## ⚛️ Frontend Setup (React + Vite)

### 1. Install Frontend Dependencies

Navigate to `apps/web` and install Node modules:

```bash
cd apps/web
npm install
```

### 2. Start Vite Development Server

Run the web frontend on `http://localhost:5173`:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🐳 Docker Deployment

To run both backend and frontend in Docker containers:

```bash
# Build and start all services
docker compose up --build

# Stop services
docker compose down
```

---

## 🧪 Verification & Testing

To run the backend test suite:

```bash
# Run unit and integration tests
pytest tests/backend/
```

To run frontend production build verification:

```bash
cd apps/web
npm run build
```
