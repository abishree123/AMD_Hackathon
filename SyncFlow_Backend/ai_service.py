"""
services/ai_service.py
-----------------------
Handles AI-powered task extraction from raw text (email/chat).
Uses OpenAI if API key is set, otherwise falls back to mock extraction logic.
Also provides resource generation based on task keywords.
"""

import os
import json
import re
from typing import List, Dict, Any
from datetime import datetime, timedelta


def _call_openai(text: str) -> List[Dict[str, Any]]:
    """
    Calls OpenAI Chat Completion API to extract tasks from raw text.
    Returns a list of task dicts.
    """
    try:
        import openai
        client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

        prompt = (
            "Extract actionable tasks, deadlines, priority level, estimated duration "
            "and dependencies from the following text. "
            "Return ONLY a valid JSON object with this structure:\n"
            '{"tasks": [{"description": "", "deadline": "ISO8601 or null", '
            '"priority": "Urgent|High|Medium|Low", "estimated_duration_hours": 1.0}]}\n\n'
            f"Text:\n{text}"
        )

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )

        raw = response.choices[0].message.content.strip()
        # Strip markdown code fences if present
        raw = re.sub(r"```(?:json)?", "", raw).strip()
        data = json.loads(raw)
        return data.get("tasks", [])

    except Exception as e:
        print(f"[AI Service] OpenAI call failed: {e}. Falling back to mock.")
        return _mock_extract(text)


def _mock_extract(text: str) -> List[Dict[str, Any]]:
    """
    Mock task extraction logic used when OpenAI is unavailable.
    Parses sentences and applies heuristic rules to detect tasks.
    """
    tasks = []
    text_lower = text.lower()

    # Heuristic keyword detection
    task_triggers = ["need to", "must", "should", "please", "finish", "complete",
                     "submit", "prepare", "send", "review", "schedule", "create",
                     "write", "build", "fix", "update", "call", "meet", "present"]

    priority_keywords = {
        "Urgent": ["urgent", "asap", "immediately", "critical", "emergency"],
        "High": ["important", "high priority", "top priority", "crucial"],
        "Medium": ["medium", "normal", "standard"],
        "Low": ["low priority", "when you can", "whenever", "optional"],
    }

    deadline_patterns = [
        (r"by\s+(tomorrow)", 1),
        (r"by\s+(today)", 0),
        (r"in\s+(\d+)\s+day", None),  # handled separately
        (r"by\s+end\s+of\s+week", 5),
        (r"next\s+week", 7),
    ]

    sentences = re.split(r'[.!?\n]+', text)

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue

        sentence_lower = sentence.lower()

        # Check if sentence contains a task trigger
        if not any(trigger in sentence_lower for trigger in task_triggers):
            continue

        # Determine priority
        priority = "Medium"
        for p, keywords in priority_keywords.items():
            if any(kw in sentence_lower for kw in keywords):
                priority = p
                break

        # Determine deadline
        deadline = None
        for pattern, day_offset in deadline_patterns:
            match = re.search(pattern, sentence_lower)
            if match:
                if day_offset is not None:
                    deadline = (datetime.now() + timedelta(days=day_offset)).isoformat()
                else:
                    # Extract number for "in X days"
                    num_match = re.search(r"in\s+(\d+)\s+day", sentence_lower)
                    if num_match:
                        days = int(num_match.group(1))
                        deadline = (datetime.now() + timedelta(days=days)).isoformat()
                break

        # Estimate duration based on task type
        duration = 1.0
        if any(w in sentence_lower for w in ["presentation", "report", "proposal"]):
            duration = 3.0
        elif any(w in sentence_lower for w in ["review", "check", "look"]):
            duration = 0.5
        elif any(w in sentence_lower for w in ["build", "develop", "create"]):
            duration = 4.0

        tasks.append({
            "description": sentence[:200],  # Truncate overly long sentences
            "deadline": deadline,
            "priority": priority,
            "estimated_duration_hours": duration,
        })

    # If nothing extracted, provide a fallback task
    if not tasks:
        tasks.append({
            "description": f"Review and action: {text[:100]}",
            "deadline": None,
            "priority": "Medium",
            "estimated_duration_hours": 1.0,
        })

    return tasks


def extract_tasks_from_text(text: str) -> List[Dict[str, Any]]:
    """
    Main entry point for task extraction.
    Uses OpenAI if OPENAI_API_KEY is set, otherwise falls back to mock.
    """
    api_key = os.getenv("OPENAI_API_KEY", "").strip()

    if api_key and api_key != "your-openai-api-key-here":
        print("[AI Service] Using OpenAI for extraction.")
        return _call_openai(text)
    else:
        print("[AI Service] No valid OpenAI key. Using mock extraction.")
        return _mock_extract(text)


def generate_resource(description: str) -> str:
    """
    Generates a supporting resource template based on the task description.
    Detects keywords and returns a contextually appropriate template.
    """
    desc_lower = description.lower()

    if "presentation" in desc_lower:
        return (
            "=== SLIDE OUTLINE ===\n"
            "Slide 1: Title & Agenda\n"
            "Slide 2: Problem Statement / Background\n"
            "Slide 3: Key Findings / Data\n"
            "Slide 4: Solution / Recommendations\n"
            "Slide 5: Implementation Roadmap\n"
            "Slide 6: Risks & Mitigation\n"
            "Slide 7: Q&A / Next Steps\n"
        )
    elif "report" in desc_lower:
        return (
            "=== REPORT TEMPLATE ===\n"
            "1. Executive Summary\n"
            "2. Introduction & Objectives\n"
            "3. Methodology\n"
            "4. Findings & Analysis\n"
            "5. Conclusions\n"
            "6. Recommendations\n"
            "7. Appendices\n"
        )
    elif "proposal" in desc_lower:
        return (
            "=== EXECUTIVE SUMMARY STRUCTURE ===\n"
            "1. Problem Statement\n"
            "2. Proposed Solution\n"
            "3. Value Proposition\n"
            "4. Budget & Resources\n"
            "5. Timeline\n"
            "6. Expected Outcomes\n"
            "7. Call to Action\n"
        )
    elif "research" in desc_lower:
        return (
            "=== ACADEMIC OUTLINE ===\n"
            "1. Abstract\n"
            "2. Introduction & Research Question\n"
            "3. Literature Review\n"
            "4. Methodology\n"
            "5. Results\n"
            "6. Discussion\n"
            "7. Conclusion\n"
            "8. References\n"
        )
    else:
        return (
            "=== GENERAL TASK GUIDE ===\n"
            "1. Define objectives and success criteria\n"
            "2. Break into subtasks\n"
            "3. Assign owners and deadlines\n"
            "4. Track progress\n"
            "5. Review and close out\n"
        )
