"""
services/productivity_service.py
----------------------------------
Tracks and computes the user's productivity score based on task metrics.
Score formula: (completed*5) + (focus_hours*10) + (auto_created*2) - (overdue*4)
Clamped to 0–100 range.
"""

from datetime import datetime, timezone
from typing import List


def compute_productivity_score(
    tasks_completed: int,
    overdue_tasks: int,
    focus_hours: float,
    tasks_auto_created: int,
) -> int:
    """
    Computes a productivity score clamped between 0 and 100.
    """
    raw_score = (
        (tasks_completed * 5) +
        (focus_hours * 10) +
        (tasks_auto_created * 2) -
        (overdue_tasks * 4)
    )
    return max(0, min(100, int(raw_score)))


def gather_metrics(tasks: List) -> dict:
    """
    Analyzes a list of Task ORM objects and computes productivity metrics.

    Returns a dict with:
    - tasks_completed
    - overdue_tasks
    - focus_hours (estimated from completed task durations)
    - tasks_auto_created (tracked via session; approximated here)
    - productivity_score
    """
    now = datetime.now(timezone.utc)

    tasks_completed = sum(1 for t in tasks if t.completed)

    overdue_tasks = 0
    for t in tasks:
        if t.deadline and not t.completed:
            dl = t.deadline
            if dl.tzinfo is None:
                dl = dl.replace(tzinfo=timezone.utc)
            if dl < now:
                overdue_tasks += 1

    # Estimate focus hours from completed tasks
    focus_hours = sum(
        (t.estimated_duration_hours or 1.0) for t in tasks if t.completed
    )

    # tasks_auto_created = total tasks (all were created by AI extraction)
    tasks_auto_created = len(tasks)

    score = compute_productivity_score(
        tasks_completed=tasks_completed,
        overdue_tasks=overdue_tasks,
        focus_hours=focus_hours,
        tasks_auto_created=tasks_auto_created,
    )

    return {
        "tasks_completed": tasks_completed,
        "overdue_tasks": overdue_tasks,
        "focus_hours": round(focus_hours, 2),
        "tasks_auto_created": tasks_auto_created,
        "productivity_score": score,
    }
