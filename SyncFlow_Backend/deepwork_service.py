"""
services/deepwork_service.py
-----------------------------
Handles Deep Work Mode: returns tasks requiring focused attention.
Criteria: priority == "Urgent", not completed, and/or scheduled today.
"""

from datetime import datetime, date
from typing import List
from services.scoring_service import score_tasks


def get_focus_tasks(tasks: List) -> List:
    """
    Filters tasks for Deep Work Mode.

    Returns tasks that are:
    - Not completed
    - AND: priority is "Urgent" OR deadline is today

    Results are sorted by score descending.
    """
    today = date.today()
    focus = []

    for task in tasks:
        if task.completed:
            continue

        is_urgent = task.priority == "Urgent"

        is_due_today = False
        if task.deadline:
            dl = task.deadline
            is_due_today = dl.date() == today

        if is_urgent or is_due_today:
            focus.append(task)

    return score_tasks(focus)
