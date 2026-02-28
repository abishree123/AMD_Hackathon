"""
models/task_model.py
--------------------
SQLAlchemy ORM model for the Task entity.
Defines the database schema for tasks extracted and managed by FlowSync AI.
"""

from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.sql import func
from database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    description = Column(String, nullable=False)
    deadline = Column(DateTime, nullable=True)
    priority = Column(String, default="Medium")  # Urgent | High | Medium | Low
    estimated_duration_hours = Column(Float, default=1.0)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
