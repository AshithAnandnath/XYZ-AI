import os
from pathlib import Path
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Search for .env in current dir, apps/api/.env, or parent directory
base_dir = Path(__file__).resolve().parent.parent.parent
env_paths = [
    base_dir / ".env",
    base_dir.parent.parent / ".env",
    Path(".env")
]

for env_path in env_paths:
    if env_path.exists():
        load_dotenv(dotenv_path=env_path, override=True)

class Settings(BaseSettings):
    PROJECT_NAME: str = "XYZ AI - Human-Like AI School Assistant"
    API_V1_STR: str = "/api/v1"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./xyz_school.db")

    # Gemini Chat Model
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    # Gemini TTS (separate from chat model)
    GEMINI_TTS_MODEL: str = os.getenv("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts")
    GEMINI_TTS_VOICE: str = os.getenv("GEMINI_TTS_VOICE", "Kore")

    # Voice provider selection: gemini | sarvam | browser
    TTS_PROVIDER: str = os.getenv("TTS_PROVIDER", "gemini")
    STT_PROVIDER: str = os.getenv("STT_PROVIDER", "browser")

    # Sarvam (kept as optional fallback)
    SARVAM_API_KEY: str = os.getenv("SARVAM_API_KEY", "")
    SARVAM_STT_MODEL: str = os.getenv("SARVAM_STT_MODEL", "saaras:v3")
    SARVAM_TTS_MODEL: str = os.getenv("SARVAM_TTS_MODEL", "bulbul:v3")
    SARVAM_TTS_SPEAKER: str = os.getenv("SARVAM_TTS_SPEAKER", "shubh")

    JWT_SECRET: str = os.getenv("JWT_SECRET", "super_secret_demo_key_xyz_ai_2026")

    class Config:
        case_sensitive = True

settings = Settings()
