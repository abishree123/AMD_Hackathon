# FlowSync AI – Smart Workflow Orchestrator

An AI-powered backend that extracts tasks from email/chat text, detects deadlines, scores and auto-schedules tasks, and tracks productivity — with full privacy-first session storage.

---

## 🚀 Quick Start

### 1. Clone & Navigate

```bash
cd flowsync-ai
```

### 2. Create Virtual Environment

```bash
python -m venv venv
source venv/bin/activate        # Linux/Mac
venv\Scripts\activate           # Windows
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment

```bash
cp .env.example .env
# Edit .env and set your OPENAI_API_KEY (optional — mock mode works without it)
```

### 5. Run the Server

```bash
cd backend
uvicorn main:app --reload
```

Server starts at: **http://localhost:8000**  
Swagger UI: **http://localhost:8000/docs**  
ReDoc: **http://localhost:8000/redoc**

---

## 📁 Project Structure

```
flowsync-ai/
├── requirements.txt
├── .env.example
└── backend/
    ├── main.py                    # App entry point, router registration
    ├── database.py                # SQLAlchemy engine & session setup
    ├── models/
    │   └── task_model.py          # Task ORM model
    ├── schemas/
    │   └── task_schema.py         # Pydantic request/response schemas
    ├── services/
    │   ├── ai_service.py          # Task extraction (OpenAI or mock)
    │   ├── scoring_service.py     # Priority scoring engine
    │   ├── scheduling_service.py  # Weekly auto-scheduler
    │   ├── productivity_service.py# Productivity score calculator
    │   └── deepwork_service.py    # Deep Work Mode filter
    ├── routers/
    │   ├── analyze_router.py      # POST /analyze
    │   ├── schedule_router.py     # POST /schedule
    │   ├── task_router.py         # Task CRUD + deep work + clear session
    │   └── productivity_router.py # GET /dashboard
    └── utils/
        └── helpers.py             # Shared utilities
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/analyze` | Extract tasks from raw text |
| `POST` | `/schedule` | Auto-schedule tasks for the week |
| `POST` | `/complete-task/{id}` | Mark task as completed |
| `POST` | `/deep-work` | Get urgent focus tasks |
| `GET`  | `/dashboard` | Full productivity dashboard |
| `GET`  | `/tasks` | List all tasks with scores |
| `POST` | `/clear-session` | Delete all tasks (privacy reset) |

---

## 📝 Example API Usage

### POST /analyze

```json
POST http://localhost:8000/analyze
{
  "raw_text": "Hey team, we need to finish the Q3 report by tomorrow urgently. Also please prepare a presentation for the client meeting next week. Someone should review the budget proposal ASAP."
}
```

**Response:**
```json
{
  "extracted_tasks": [
    {
      "id": 1,
      "description": "we need to finish the Q3 report by tomorrow urgently",
      "deadline": "2024-01-16T10:00:00",
      "priority": "Urgent",
      "estimated_duration_hours": 3.0,
      "completed": false,
      "score": 22
    }
  ],
  "total_extracted": 3
}
```

---

### POST /schedule

```json
POST http://localhost:8000/schedule
{
  "available_hours_per_day": 6
}
```

**Response:**
```json
{
  "weekly_schedule": {
    "Monday": [1, 3],
    "Tuesday": [2],
    "Wednesday": [],
    "Thursday": [],
    "Friday": [],
    "Saturday": [],
    "Sunday": []
  },
  "unscheduled_task_ids": []
}
```

---

### GET /dashboard

```json
{
  "total_tasks": 5,
  "urgent_tasks": 2,
  "completed_tasks": 1,
  "productivity_score": 47,
  "weekly_schedule": { ... },
  "metrics": {
    "tasks_completed": 1,
    "overdue_tasks": 0,
    "focus_hours": 3.0,
    "tasks_auto_created": 5,
    "productivity_score": 47
  }
}
```

---

## ⚙️ Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENAI_API_KEY` | *(empty)* | OpenAI key. If absent, mock extraction is used |
| `DATABASE_URL` | `sqlite:///./flowsync.db` | Database connection string |

---

## 🔒 Privacy

- Only extracted task metadata is stored (no raw transcripts)
- All data lives in a local SQLite file
- Use `POST /clear-session` to wipe all stored data instantly
- The `.db` file can be safely deleted at any time

---

## 🧠 Scoring Formula

```
score = (deadline_weight × 2) + (priority_weight × 3)

deadline_weight:  5=overdue/24h, 4=48h, 3=3days, 2=7days, 1=beyond
priority_weight:  4=Urgent, 3=High, 2=Medium, 1=Low
max score = 22
```

## 📊 Productivity Score Formula

```
score = (tasks_completed × 5) + (focus_hours × 10) + (tasks_auto_created × 2) − (overdue_tasks × 4)
clamped to 0–100
```

---

## 🧪 Running Without OpenAI

FlowSync works fully in **mock mode** when no API key is provided. The mock extractor uses heuristic keyword analysis on the input text and returns structured tasks automatically.

---

## 🏗️ Production Notes

- Replace SQLite with PostgreSQL for multi-user deployments
- Add authentication middleware (JWT/OAuth2)
- Restrict CORS origins in `main.py`
- Use environment secrets manager for `OPENAI_API_KEY`
- Consider Redis for session-scoped caching
