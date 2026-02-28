"""
routers/productivity_router.py
-------------------------------
Handles the /dashboard endpoint.
Returns a full summary: task counts, productivity metrics, and weekly schedule.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.task_model import Task
from schemas.task_schema import DashboardResponse, ProductivityMetrics, WeeklySchedule
from services.productivity_service import gather_metrics
from services.scheduling_service import auto_schedule

router = APIRouter(prefix="", tags=["Productivity"])


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    """
    Returns a comprehensive dashboard view:
    - Total, urgent, and completed task counts
    - Productivity score and detailed metrics
    - A generated weekly schedule (using 8h/day as default)
    """
    all_tasks = db.query(Task).all()

    total_tasks = len(all_tasks)
    urgent_tasks = sum(1 for t in all_tasks if t.priority == "Urgent" and not t.completed)
    completed_tasks = sum(1 for t in all_tasks if t.completed)

    # Compute productivity metrics
    metrics_data = gather_metrics(all_tasks)

    # Generate weekly schedule (8h/day default)
    incomplete = [t for t in all_tasks if not t.completed]
    if incomplete:
        schedule_dict, _ = auto_schedule(incomplete, available_hours_per_day=8.0)
        weekly_schedule = WeeklySchedule(**schedule_dict)
    else:
        weekly_schedule = WeeklySchedule()

    return DashboardResponse(
        total_tasks=total_tasks,
        urgent_tasks=urgent_tasks,
        completed_tasks=completed_tasks,
        productivity_score=metrics_data["productivity_score"],
        weekly_schedule=weekly_schedule,
        metrics=ProductivityMetrics(
            tasks_completed=metrics_data["tasks_completed"],
            overdue_tasks=metrics_data["overdue_tasks"],
            focus_hours=metrics_data["focus_hours"],
            tasks_auto_created=metrics_data["tasks_auto_created"],
            productivity_score=metrics_data["productivity_score"],
        ),
    )
