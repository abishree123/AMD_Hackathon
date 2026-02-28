"""
main.py
--------
FlowSync AI – Smart Workflow Orchestrator
FastAPI application entry point.

Registers all routers, initializes the database,
and provides a health check endpoint.

Run with:
    uvicorn main:app --reload
"""

import sys
import os

# Ensure the backend directory is on the path so imports work
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import engine, Base

# Import all ORM models so they register with SQLAlchemy
from models import task_model  # noqa: F401

# Import routers
from routers.analyze_router import router as analyze_router
from routers.schedule_router import router as schedule_router
from routers.task_router import router as task_router
from routers.productivity_router import router as productivity_router

# ─────────────────────────────────────────────
# Create database tables on startup
# ─────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

# ─────────────────────────────────────────────
# Initialize FastAPI app
# ─────────────────────────────────────────────
app = FastAPI(
    title="FlowSync AI – Smart Workflow Orchestrator",
    description=(
        "AI-powered backend that extracts tasks from email/chat text, "
        "detects deadlines, scores and schedules tasks, and tracks productivity."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─────────────────────────────────────────────
# CORS Middleware (allow all origins for dev)
# ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Register Routers
# ─────────────────────────────────────────────
app.include_router(analyze_router)
app.include_router(schedule_router)
app.include_router(task_router)
app.include_router(productivity_router)


# ─────────────────────────────────────────────
# Health Check
# ─────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return JSONResponse(content={
        "status": "🚀 FlowSync AI is running",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": [
            "POST /analyze",
            "POST /schedule",
            "POST /complete-task/{id}",
            "POST /deep-work",
            "GET  /dashboard",
            "POST /clear-session",
            "GET  /tasks",
        ]
    })


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
