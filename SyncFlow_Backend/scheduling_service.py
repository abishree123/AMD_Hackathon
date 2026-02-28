"""
services/scheduling_service.py
-------------------------------
Auto-schedules tasks across a work week based on available hours per day.
Tasks are sorted by score and allocated greedily. Overflow tasks are marked unscheduled.
"""

from typing import List, Dict, Tuple
from services.scoring_service import score_tasks

DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def auto_schedule(tasks: List, available_hours_per_day: float) -> Tuple[Dict[str, List[int]], List[int]]:
    """
    Allocates tasks to days of the week based on estimated duration and available hours.

    Args:
        tasks: List of Task ORM objects (incomplete tasks only).
        available_hours_per_day: Max hours that can be worked per day.

    Returns:
        Tuple of:
        - weekly_schedule: dict mapping day name -> list of task IDs
        - unscheduled: list of task IDs that couldn't be scheduled (overflow)
    """
    # Sort tasks by priority score (highest first)
    sorted_tasks = score_tasks([t for t in tasks if not t.completed])

    # Initialize schedule
    schedule: Dict[str, List[int]] = {day: [] for day in DAYS_OF_WEEK}
    day_hours_used: Dict[str, float] = {day: 0.0 for day in DAYS_OF_WEEK}
    unscheduled: List[int] = []

    for task in sorted_tasks:
        duration = task.estimated_duration_hours or 1.0
        scheduled = False

        for day in DAYS_OF_WEEK:
            remaining = available_hours_per_day - day_hours_used[day]
            if remaining >= duration:
                schedule[day].append(task.id)
                day_hours_used[day] += duration
                scheduled = True
                break

        if not scheduled:
            unscheduled.append(task.id)

    return schedule, unscheduled
