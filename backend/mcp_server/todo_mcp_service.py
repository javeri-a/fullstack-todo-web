import asyncio
from typing import Dict, Any, List
from sqlmodel import Session, select
from models.todo_models import Task, Conversation, Message
from models.database import get_session


class TodoMCPService:
    """MCP service for todo operations"""
    
    def __init__(self):
        # In a real implementation, we would connect to the database here
        # For now, we'll use a placeholder
        pass
    
    async def add_task(self, user_id: str, title: str, description: str = None) -> Dict[str, Any]:
        """Add a new task"""
        with next(get_session()) as session:
            task = Task(user_id=user_id, title=title, description=description)
            session.add(task)
            session.commit()
            session.refresh(task)
            
            return {
                "task_id": task.id,
                "status": "created",
                "title": task.title
            }
    
    async def list_tasks(self, user_id: str, status: str = "all") -> List[Dict[str, Any]]:
        """List tasks based on status"""
        with next(get_session()) as session:
            query = select(Task).where(Task.user_id == user_id)
            
            if status == "pending":
                query = query.where(Task.completed == False)
            elif status == "completed":
                query = query.where(Task.completed == True)
                
            tasks = session.exec(query).all()
            
            return [
                {
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "completed": task.completed
                }
                for task in tasks
            ]
    
    async def complete_task(self, user_id: str, task_id: int) -> Dict[str, Any]:
        """Mark a task as complete"""
        with next(get_session()) as session:
            task = session.get(Task, task_id)
            
            if not task or task.user_id != user_id:
                raise ValueError("Task not found or unauthorized")
                
            task.completed = True
            session.add(task)
            session.commit()
            session.refresh(task)
            
            return {
                "task_id": task.id,
                "status": "completed",
                "title": task.title
            }
    
    async def delete_task(self, user_id: str, task_id: int) -> Dict[str, Any]:
        """Delete a task"""
        with next(get_session()) as session:
            task = session.get(Task, task_id)
            
            if not task or task.user_id != user_id:
                raise ValueError("Task not found or unauthorized")
                
            session.delete(task)
            session.commit()
            
            return {
                "task_id": task.id,
                "status": "deleted",
                "title": task.title
            }
    
    async def update_task(
        self, user_id: str, task_id: int, title: str = None, description: str = None
    ) -> Dict[str, Any]:
        """Update a task"""
        with next(get_session()) as session:
            task = session.get(Task, task_id)
            
            if not task or task.user_id != user_id:
                raise ValueError("Task not found or unauthorized")
                
            if title is not None:
                task.title = title
            if description is not None:
                task.description = description
                
            session.add(task)
            session.commit()
            session.refresh(task)
            
            return {
                "task_id": task.id,
                "status": "updated",
                "title": task.title
            }


# Initialize the service
todo_service = TodoMCPService()