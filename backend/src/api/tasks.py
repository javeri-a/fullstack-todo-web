from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session
from typing import Any, Optional
from uuid import UUID
from ..database import get_session
from ..models.task import Task, TaskCreate, TaskRead, TaskUpdate
from ..models.user import User
from ..services.task_service import TaskService
from ..auth.service import get_current_user

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=list[TaskRead])
def get_tasks(
    limit: int = 20,
    offset: int = 0,
    status_filter: Optional[str] = None,
    sort: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
) -> Any:
    """
    Get all tasks for the authenticated user.
    """
    task_service = TaskService(session)
    
    tasks = task_service.get_tasks_by_user(
        user_id=current_user.id,
        limit=limit,
        offset=offset,
        status=status_filter,
        sort=sort
    )
    
    return tasks


@router.post("/", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(
    task_create: TaskCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
) -> Any:
    """
    Create a new task for the authenticated user.
    """
    task_service = TaskService(session)

    # Validate title length
    if not (1 <= len(task_create.title) <= 255):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Title must be between 1 and 255 characters"
        )

    # Validate description length
    if task_create.description and len(task_create.description) > 1000:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Description must be less than 1000 characters"
        )

    # Validate status if provided
    if task_create.status and task_create.status not in ["pending", "completed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Status must be either 'pending' or 'completed'"
        )

    task = task_service.create_task(task_create, current_user.id)
    return task


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
) -> Any:
    """
    Get a specific task for the authenticated user.
    """
    task_service = TaskService(session)
    
    task = task_service.get_task_by_id(task_id, current_user.id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    return task


@router.put("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: UUID,
    task_update: TaskUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
) -> Any:
    """
    Update a specific task for the authenticated user.
    """
    task_service = TaskService(session)
    
    task = task_service.update_task(task_id, current_user.id, task_update)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Delete a specific task for the authenticated user.
    """
    task_service = TaskService(session)

    success = task_service.delete_task(task_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )


@router.patch("/{task_id}/complete", response_model=TaskRead)
def toggle_task_completion(
    task_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
) -> Any:
    """
    Toggle the completion status of a specific task for the authenticated user.
    """
    task_service = TaskService(session)

    task = task_service.get_task_by_id(task_id, current_user.id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Toggle the status
    new_status = "completed" if task.status != "completed" else "pending"

    task_update = TaskUpdate(status=new_status)
    updated_task = task_service.update_task(task_id, current_user.id, task_update)

    return updated_task