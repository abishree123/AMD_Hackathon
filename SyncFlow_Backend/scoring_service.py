"""
services/scoring_service.py
----------------------------
Computes priority scores for tasks based on deadline urgency and priority level.
Score formula: (deadline_weight * 2) + (priority_weight * 3)
"""

from datetime import datetime, timezone
from typing import List, Dict, Any


def _deadline_weight(deadline) -> int:
    """
    Returns a weight (1–5) based on how soon the deadline is.
    Higher weight = more urgent.
    """
    if deadline is None:
        return 1  # No deadline = lowest urgency

    now = datetime.now(timezone.utc)

    # Normalize deadline to UTC-aware if naive
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)

    hours_remaining = (deadline - now).total_seconds() / 3600

    if hours_remaining < 0:
        return 5  # Overdue — treat as most urgent
    elif hours_remaining < 24:
        return 5
    elif hours_remaining < 48:
        return 4
    elif hours_remaining < 72:  # <3 days
        return 3
    elif hours_remaining < 168:  # <7 days
        return 2
    else:
        return 1


def _priority_weight(priority: str) -> int:
    """
    Maps priority string to numeric weight.
    """
    weights = {
        "Urgent": 4,
        "High": 3,
        "Medium": 2,
        "Low": 1,
    }
    return weights.get(priority, 2)


def compute_score(task) -> int:
    """
    Computes a composite score for a single task (ORM model or dict).
    Formula: (deadline_weight * 2) + (priority_weight * 3)
    Max possible score: (5*2) + (4*3) = 22
    """
    deadline = getattr(task, "deadline", None) or (task.get("deadline") if isinstance(task, dict) else None)
    priority = getattr(task, "priority", "Medium") or (task.get("priority", "Medium") if isinstance(task, dict) else "Medium")

    dw = _deadline_weight(deadline)
    pw = _priority_weight(priority)

    return (dw * 2) + (pw * 3)


def score_tasks(tasks: List) -> List:
    """
    Takes a list of task ORM objects, computes scores, and returns
    them sorted in descending order (highest priority first).
    """
    scored = sorted(tasks, key=lambda t: compute_score(t), reverse=True)
    return scored
