"""
utils/helpers.py
-----------------
Shared utility functions used across the application.
Includes datetime parsing, deduplication checks, and response formatting helpers.
"""

from datetime import datetime
from typing import Optional, List, Any
import hashlib


def parse_deadline(deadline_str: Optional[str]) -> Optional[datetime]:
    """
    Attempts to parse a deadline string into a datetime object.
    Handles ISO 8601 format and a few common variations.
    Returns None if parsing fails or input is None/empty.
    """
    if not deadline_str:
        return None

    formats = [
        "%Y-%m-%dT%H:%M:%S",
        "%Y-%m-%dT%H:%M:%S.%f",
        "%Y-%m-%dT%H:%M:%SZ",
        "%Y-%m-%d %H:%M:%S",
        "%Y-%m-%d",
        "%d/%m/%Y",
        "%m/%d/%Y",
    ]

    for fmt in formats:
        try:
            return datetime.strptime(deadline_str.strip(), fmt)
        except (ValueError, AttributeError):
            continue

    print(f"[Helpers] Could not parse deadline: '{deadline_str}'. Setting to None.")
    return None


def generate_description_hash(description: str) -> str:
    """
    Generates a short hash from a task description for deduplication.
    """
    normalized = description.strip().lower()
    return hashlib.md5(normalized.encode()).hexdigest()


def is_duplicate_task(description: str, existing_tasks: List[Any]) -> bool:
    """
    Checks if a task with a very similar description already exists.
    Uses normalized string comparison for simple deduplication.
    """
    incoming_hash = generate_description_hash(description)
    for task in existing_tasks:
        if generate_description_hash(task.description) == incoming_hash:
            return True
    return False


def clamp(value: float, min_val: float, max_val: float) -> float:
    """Clamps a value between min and max."""
    return max(min_val, min(max_val, value))


def safe_float(value: Any, default: float = 1.0) -> float:
    """Safely converts a value to float with a fallback default."""
    try:
        return float(value)
    except (TypeError, ValueError):
        return default
