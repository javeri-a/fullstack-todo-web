from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from models.todo_models import Task
from sqlmodel import Session, select
from models.database import get_session
import html


app = FastAPI(title="Todo Web Application API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Task request model with validation
class TaskRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    status: Optional[str] = Field("pending", pattern="^(pending|completed)$")
    priority: Optional[str] = Field("medium", pattern="^(low|medium|high)$")
    category: Optional[str] = Field("General", max_length=50)
    due_date: Optional[str] = None


# Task endpoints for users
@app.get("/api/{user_id}/tasks")
async def get_user_tasks(user_id: str):
    """Get all tasks for a specific user"""
    try:
        with next(get_session()) as session:
            tasks = session.exec(select(Task).where(Task.user_id == user_id)).all()
            return tasks
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/{user_id}/tasks")
async def create_task(user_id: str, task_request: TaskRequest):
    """Create a new task for a specific user"""
    try:
        # Sanitize inputs
        sanitized_title = html.escape(task_request.title)
        sanitized_description = html.escape(task_request.description) if task_request.description else ""

        with next(get_session()) as session:
            task = Task(
                user_id=user_id,
                title=sanitized_title,
                description=sanitized_description,
                status=task_request.status,
                priority=task_request.priority,
                category=task_request.category,
                due_date=task_request.due_date
            )
            session.add(task)
            session.commit()
            session.refresh(task)
            return task
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/api/{user_id}/tasks/{task_id}")
async def get_task(user_id: str, task_id: str):
    """Get a specific task for a user"""
    try:
        with next(get_session()) as session:
            task = session.get(Task, task_id)
            if not task or task.user_id != user_id:
                raise HTTPException(status_code=404, detail="Task not found")
            return task
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/{user_id}/tasks/{task_id}")
async def update_task(user_id: str, task_id: str, task_data: dict):
    """Update a specific task for a user"""
    try:
        with next(get_session()) as session:
            task = session.get(Task, task_id)
            if not task or task.user_id != user_id:
                raise HTTPException(status_code=404, detail="Task not found")

            # Update task fields
            for field in ['title', 'description', 'status', 'priority', 'category', 'due_date']:
                if field in task_data:
                    setattr(task, field, task_data[field])

            session.add(task)
            session.commit()
            session.refresh(task)
            return task
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/{user_id}/tasks/{task_id}")
async def delete_task(user_id: str, task_id: str):
    """Delete a specific task for a user"""
    try:
        with next(get_session()) as session:
            task = session.get(Task, task_id)
            if not task or task.user_id != user_id:
                raise HTTPException(status_code=404, detail="Task not found")

            session.delete(task)
            session.commit()
            return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/{user_id}/tasks/reorder")
async def reorder_tasks(user_id: str, task_ids: dict):
    """Reorder tasks for a user"""
    try:
        # For now, just return success since we don't have position in the model
        # In a full implementation, we would update the position field of each task
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
def health_check():
    return {"status": "healthy", "service": "Todo Web Application API"}