# 🎨 FlowSync AI – Frontend

This is the frontend application for **FlowSync AI – Smart Workflow Orchestrator**.

Built using React and modern UI principles, this interface enables users to interact with the AI-powered backend system for task automation and productivity management.

---

## 🚀 Tech Stack

- React (Vite)
- Tailwind CSS
- Axios (API communication)
- React Router
- Context API (Global State Management)

---
---

## 🎯 Frontend Responsibilities

The frontend handles:

- User input collection
- API communication with backend
- Rendering dashboard analytics
- Task visualization
- Scheduling view
- Deep Work mode interface
- State management
- Error handling & loading states

---

## 🖥 Main Pages & Features

### 1️⃣ Dashboard

Displays:
- Total tasks
- Urgent tasks
- Productivity score
- Focus hours
- Weekly productivity chart
- Workflow activity timeline

Purpose:
Provides a quick overview of user productivity metrics.

---

### 2️⃣ Inbox Monitor (Analyze Page)

Functionality:
- Accepts raw email/message input
- Sends input to backend using `/analyze`
- Displays extracted tasks
- Shows priority & deadlines
- Updates dashboard metrics automatically

---

### 3️⃣ Orchestrator View

Displays:
- Task extraction results
- Scoring pipeline visualization
- Execution status updates

Purpose:
Helps user understand how the system processed their input.

---

### 4️⃣ Scheduler Page

Functionality:
- Displays weekly calendar
- Shows scheduled tasks
- Auto-schedule button triggers `/schedule`
- Visual representation of task distribution

---

### 5️⃣ Resource Generator

Displays:
- AI-generated report templates
- Presentation outlines
- Proposal structures
- Preview & copy functionality

---

### 6️⃣ Deep Work Mode

Features:
- Filters urgent tasks only
- 25-minute focus timer
- Minimal distraction interface
- Tracks focus hours
- Updates productivity score

---

## 🔄 State Management

The frontend uses Context API to maintain:

- tasks[]
- schedule{}
- generatedResources[]
- productivityScore
- focusHours
- deepWorkEnabled
- loading states
- error messages

All updates are reactive and trigger UI re-render.

---

## 🔗 API Integration

The frontend communicates with backend using Axios.

Base URL:http://127.0.0.1:8000


Main API calls:

- POST `/analyze`
- POST `/schedule`
- POST `/complete-task/{id}`
- POST `/deep-work`
- GET `/dashboard`
- POST `/clear-session`

---

## ⚡ Key UI Features

- Responsive design
- Dark mode layout
- Smooth animations
- Toast notifications
- Loading indicators
- Error handling
- Optimistic UI updates
- Real-time dashboard updates

---

## 🧪 How to Run Frontend