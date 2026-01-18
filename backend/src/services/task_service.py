from sqlmodel import Session, select
from typing import List, Optional
from uuid import UUID
from ..models.task import Task, TaskCreate, TaskUpdate
from ..models.user import User


class TaskService:
    def __init__(self, session: Session):
        self.session = session

    def create_task(self, task_create: TaskCreate, user_id: UUID) -> Task:
        """
        Create a new task for a specific user.
        """
        db_task = Task(
            title=task_create.title,
            description=task_create.description,
            status=task_create.status,
            due_date=task_create.due_date,
            user_id=user_id
        )
        
        self.session.add(db_task)
        self.session.commit()
        self.session.refresh(db_task)
        
        return db_task

    def get_task_by_id(self, task_id: UUID, user_id: UUID) -> Optional[Task]:
        """
        Get a task by ID for a specific user.
        """
        statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
        task = self.session.exec(statement).first()
        return task

    def get_tasks_by_user(
        self, 
        user_id: UUID, 
        limit: int = 20, 
        offset: int = 0, 
        status: Optional[str] = None,
        sort: Optional[str] = None
    ) -> List[Task]:
        """
        Get all tasks for a specific user with optional filtering and pagination.
        """
        statement = select(Task).where(Task.user_id == user_id)
        
        # Apply status filter if provided
        if status:
            statement = statement.where(Task.status == status)
        
        # Apply sorting if provided
        if sort == "created_at":
            statement = statement.order_by(Task.created_at)
        elif sort == "due_date":
            statement = statement.order_by(Task.due_date)
        elif sort == "title":
            statement = statement.order_by(Task.title)
        
        # Apply pagination
        statement = statement.offset(offset).limit(limit)
        
        tasks = self.session.exec(statement).all()
        return tasks

    def update_task(self, task_id: UUID, user_id: UUID, task_update: TaskUpdate) -> Optional[Task]:
        """
        Update a task for a specific user.
        """
        statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
        task = self.session.exec(statement).first()
        
        if not task:
            return None
        
        # Update task fields
        for field, value in task_update.dict(exclude_unset=True).items():
            setattr(task, field, value)
        
        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)
        
        return task

    def delete_task(self, task_id: UUID, user_id: UUID) -> bool:
        """
        Delete a task for a specific user.
        """
        statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
        task = self.session.exec(statement).first()
        
        if not task:
            return False
        
        self.session.delete(task)
        self.session.commit()
        
        return True