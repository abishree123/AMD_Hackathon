"""
routers/analyze_router.py
--------------------------
Handles the /analyze endpoint.
Extracts tasks from raw text, saves them to the database, scores them,
and returns enriched task objects with scores and optional resources.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.task_model import Task
from schemas.task_schema import AnalyzeRequest, AnalyzeResponse, TaskWithScore
from services.ai_service import extract_tasks_from_text, generate_resource
from services.scoring_service import compute_score
from utils.helpers import parse_deadline, is_duplicate_task

router = APIRouter(prefix="", tags=["Analyze"])


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_text(request: AnalyzeRequest, db: Session = Depends(get_db)):
    """
    Extracts tasks from raw email/chat text using AI.
    - Deduplicates against existing tasks
    - Saves new tasks to the database
    - Scores each task
    - Returns all extracted tasks with scores
    """
    if not request.raw_text.strip():
        raise HTTPException(status_code=400, detail="raw_text cannot be empty.")

    # Step 1: Extract tasks using AI or mock
    extracted = extract_tasks_from_text(request.raw_text)

    if not extracted:
        raise HTTPException(status_code=422, detail="No tasks could be extracted from the provided text.")

    # Step 2: Load existing tasks for deduplication
    existing_tasks = db.query(Task).all()

    saved_tasks: List[Task] = []

    for task_data in extracted:
        description = task_data.get("description", "").strip()
        if not description:
            continue

        # Deduplicate
        if is_duplicate_task(description, existing_tasks):
            print(f"[Analyze] Skipping duplicate: '{description[:50]}'")
            continue

        # Parse deadline safely
        deadline = parse_deadline(task_data.get("deadline"))

        # Validate priority
        priority = task_data.get("priority", "Medium")
        if priority not in ("Urgent", "High", "Medium", "Low"):
            priority = "Medium"

        duration = float(task_data.get("estimated_duration_hours") or 1.0)

        new_task = Task(
            description=description,
            deadline=deadline,
            priority=priority,
            estimated_duration_hours=duration,
            completed=False,
        )
        db.add(new_task)
        existing_tasks.append(new_task)  # Update dedup list in-memory
        saved_tasks.append(new_task)

    db.commit()

    # Refresh to get IDs
    for task in saved_tasks:
        db.refresh(task)

    # Step 3: Build scored response
    result: List[TaskWithScore] = []
    for task in saved_tasks:
        score = compute_score(task)
        resource = generate_resource(task.description)
        task_out = TaskWithScore(
            id=task.id,
            description=task.description,
            deadline=task.deadline,
            priority=task.priority,
            estimated_duration_hours=task.estimated_duration_hours,
            completed=task.completed,
            created_at=task.created_at,
            updated_at=task.updated_at,
            score=score,
        )
        result.append(task_out)

    # Sort by score descending
    result.sort(key=lambda t: t.score, reverse=True)

    return AnalyzeResponse(
        extracted_tasks=result,
        total_extracted=len(result),
    )
