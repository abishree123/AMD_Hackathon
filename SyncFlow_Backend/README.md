FlowSync AI Backend is responsible for:

1️⃣ Receiving raw email/message text from the frontend

2️⃣ Extracting actionable tasks using AI logic

3️⃣ Detecting deadlines and assigning priority levels

4️⃣ Scoring tasks based on urgency and importance

5️⃣ Storing structured task data using SQLite and SQLAlchemy

6️⃣ Automatically scheduling tasks into a weekly plan

7️⃣ Generating resource templates (reports, presentations, proposals)

8️⃣ Calculating productivity score using completed tasks and focus hours

9️⃣ Supporting Deep Work mode by filtering urgent tasks

🔟 Providing REST API endpoints such as /analyze, /schedule, /complete-task, /deep-work, /dashboard, and /clear-session

Runs using:

Python 3.12

FastAPI

SQLite

Uvicorn

Access API docs at:
http://127.0.0.1:8000/docs