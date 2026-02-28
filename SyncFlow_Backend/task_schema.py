"""
schemas/task_schema.py
----------------------
Pydantic schemas for request/response validation and serialization.
Keeps API contracts clean and separate from ORM models.
"""

from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class PriorityEnum(str, Enum):
    urgent = "Urgent"
    high = "High"
    medium = "Medium"
    low = "Low"


class TaskCreate(BaseModel):
    """Schema for creating a task manually."""
    description: str
    deadline: Optional[datetime] = None
    priority: PriorityEnum = PriorityEnum.medium
    estimated_duration_hours: float = 1.0


class TaskResponse(BaseModel):
    """Schema for returning a task from the API."""
    id: int
    description: str
    deadline: Optional[datetime] = None
    priority: str
    estimated_duration_hours: float
    completed: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TaskWithScore(TaskResponse):
    """Task response extended with a computed score."""
    score: int = 0


class AnalyzeRequest(BaseModel):
    """Request schema for the /analyze endpoint."""
    raw_text: str


class AnalyzeResponse(BaseModel):
    """Response schema for the /analyze endpoint."""
    extracted_tasks: List[TaskWithScore]
    total_extracted: int


class ScheduleRequest(BaseModel):
    """Request schema for the /schedule endpoint."""
    available_hours_per_day: float = 8.0


class WeeklySchedule(BaseModel):
    """Weekly schedule mapping days to lists of task IDs."""
    Monday: List[int] = []
    Tuesday: List[int] = []
    Wednesday: List[int] = []
    Thursday: List[int] = []
    Friday: List[int] = []
    Saturday: List[int] = []
    Sunday: List[int] = []


class ScheduleResponse(BaseModel):
    """Response schema for the /schedule endpoint."""
    weekly_schedule: WeeklySchedule
    unscheduled_task_ids: List[int] = []


class ProductivityMetrics(BaseModel):
    """Productivity tracking data."""
    tasks_completed: int
    overdue_tasks: int
    focus_hours: float
    tasks_auto_created: int
    productivity_score: int


class DashboardResponse(BaseModel):
    """Dashboard summary response."""
    total_tasks: int
    urgent_tasks: int
    completed_tasks: int
    productivity_score: int
    weekly_schedule: Optional[WeeklySchedule] = None
    metrics: ProductivityMetrics


class DeepWorkResponse(BaseModel):
    """Response for /deep-work endpoint."""
    focus_tasks: List[TaskWithScore]
    total_focus_tasks: int
    message: str


class ClearSessionResponse(BaseModel):
    """Response confirming session clear."""
    message: str
    tasks_deleted: int
