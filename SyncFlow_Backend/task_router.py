"""
routers/task_router.py
-----------------------
Handles task management endpoints:
- POST /complete-task/{id} — marks a task as completed
- POST /deep-work — returns urgent focus tasks
- POST /clear-session — deletes all tasks (privacy reset)
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.task_model import Task
from schemas.task_schema import (
    TaskWithScore, DeepWorkResponse, ClearSessionResponse, TaskCreate, TaskResponse
)
from services.scoring_service import compute_score
from services.deepwork_service import get_focus_tasks

router = APIRouter(prefix="", tags=["Tasks"])


@router.post("/complete-task/{task_id}", response_model=TaskWithScore)
def complete_task(task_id: int, db: Session = Depends(get_db)):
    """
    Marks a task as completed and returns the updated task with its score.
    """
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(status_code=404, detail=f"Task with ID {task_id} not found.")

    if task.completed:
        raise HTTPException(status_code=400, detail="Task is already marked as completed.")

    task.completed = True
    db.commit()
    db.refresh(task)

    return TaskWithScore(
        id=task.id,
        description=task.description,
        deadline=task.deadline,
        priority=task.priority,
        estimated_duration_hours=task.estimated_duration_hours,
        completed=task.completed,
        created_at=task.created_at,
        updated_at=task.updated_at,
        score=compute_score(task),
    )


@router.post("/deep-work", response_model=DeepWorkResponse)
def deep_work_mode(db: Session = Depends(get_db)):
    """
    Returns tasks for Deep Work Mode:
    - Priority is "Urgent"
    - OR deadline is today
    - AND not completed

    Sorted by score descending.
    """
    all_tasks = db.query(Task).all()
    focus_tasks = get_focus_tasks(all_tasks)

    result = [
        TaskWithScore(
            id=t.id,
            description=t.description,
            deadline=t.deadline,
            priority=t.priority,
            estimated_duration_hours=t.estimated_duration_hours,
            completed=t.completed,
            created_at=t.created_at,
            updated_at=t.updated_at,
            score=compute_score(t),
        )
        for t in focus_tasks
    ]

    message = (
        f"🎯 {len(result)} focus task(s) identified. Enter Deep Work Mode!"
        if result else
        "✅ No urgent tasks. Great time for planning or low-priority work."
    )

    return DeepWorkResponse(
        focus_tasks=result,
        total_focus_tasks=len(result),
        message=message,
    )


@router.post("/clear-session", response_model=ClearSessionResponse)
def clear_session(db: Session = Depends(get_db)):
    """
    Privacy endpoint: deletes ALL tasks from the session database.
    Raw transcripts are never stored permanently — only extracted tasks are affected.
    """
    count = db.query(Task).count()
    db.query(Task).delete()
    db.commit()

    return ClearSessionResponse(
        message=f"Session cleared. All {count} task(s) have been deleted.",
        tasks_deleted=count,
    )


@router.get("/tasks", response_model=list[TaskWithScore])
def list_all_tasks(db: Session = Depends(get_db)):
    """
    Returns all tasks with computed scores. Useful for debugging and UI listing.
    """
    tasks = db.query(Task).all()
    return [
        TaskWithScore(
            id=t.id,
            description=t.description,
            deadline=t.deadline,
            priority=t.priority,
            estimated_duration_hours=t.estimated_duration_hours,
            completed=t.completed,
            created_at=t.created_at,
            updated_at=t.updated_at,
            score=compute_score(t),
        )
        for t in tasks
    ]
