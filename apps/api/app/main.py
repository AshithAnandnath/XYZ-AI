from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import init_db
from app.db.seed import seed_db
from app.api.health import router as health_router
from app.api.auth import router as auth_router
from app.api.school import router as school_router
from app.api.chat import router as chat_router
from app.api.voice import router as voice_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup tasks
    init_db()
    seed_db()
    yield
    # Shutdown tasks

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(health_router, tags=["Health"])
app.include_router(health_router, prefix=settings.API_V1_STR, tags=["Health"])
app.include_router(auth_router, prefix=settings.API_V1_STR, tags=["Auth"])
app.include_router(school_router, prefix=settings.API_V1_STR, tags=["School Services"])
app.include_router(chat_router, prefix=settings.API_V1_STR, tags=["AI Chat"])
app.include_router(voice_router, prefix=settings.API_V1_STR, tags=["Voice Services"])

@app.get("/")
def root():
    return {
        "message": "Welcome to XYZ AI Assistant API",
        "health": "/health",
        "docs": "/docs"
    }
