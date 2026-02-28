"""
routers/schedule_router.py
---------------------------
Handles the /schedule endpoint.
Auto-schedules all incomplete tasks into the work week
based on available hours per day.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.task_model import Task
from schemas.task_schema import ScheduleRequest, ScheduleResponse, WeeklySchedule
from services.scheduling_service import auto_schedule

router = APIRouter(prefix="", tags=["Schedule"])


@router.post("/schedule", response_model=ScheduleResponse)
def schedule_tasks(request: ScheduleRequest, db: Session = Depends(get_db)):
    """
    Auto-schedules all incomplete tasks into a weekly calendar.
    Tasks are sorted by priority score and allocated greedily per day.
    Tasks that don't fit are returned in unscheduled_task_ids.
    """
    if request.available_hours_per_day <= 0:
        raise HTTPException(status_code=400, detail="available_hours_per_day must be greater than 0.")

    tasks = db.query(Task).filter(Task.completed == False).all()

    if not tasks:
        # Return empty schedule if no tasks exist
        return ScheduleResponse(
            weekly_schedule=WeeklySchedule(),
            unscheduled_task_ids=[],
        )

    schedule_dict, unscheduled = auto_schedule(tasks, request.available_hours_per_day)

    return ScheduleResponse(
        weekly_schedule=WeeklySchedule(**schedule_dict),
        unscheduled_task_ids=unscheduled,
    )
