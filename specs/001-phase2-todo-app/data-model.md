# Data Model: Todo Web Application – Phase II

**Created**: 2026-01-03
**Feature**: Todo Web Application – Phase II
**Branch**: 001-phase2-todo-app

## Overview

This document defines the data models for the Todo Web Application – Phase II, following the specifications and using SQLModel for the ORM layer with Neon PostgreSQL as the database.

## Entity Models

### User Model

**Table Name**: `users`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, NOT NULL | Unique identifier for the user |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User's email address |
| password_hash | VARCHAR(255) | NOT NULL | Hashed password using bcrypt or similar |
| first_name | VARCHAR(100) | NULL | User's first name |
| last_name | VARCHAR(100) | NULL | User's last name |
| is_active | BOOLEAN | DEFAULT TRUE | Whether the account is active |
| email_verified | BOOLEAN | DEFAULT FALSE | Whether the email has been verified |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Account creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Relationships**:
- One-to-Many: User to Tasks (user.tasks)

**Validation Rules**:
- Email must be unique across all users
- Email must follow standard email format
- Password must be hashed before storage
- created_at is set automatically on record creation
- updated_at is updated automatically on any record modification

### Task Model

**Table Name**: `tasks`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, NOT NULL | Unique identifier for the task |
| user_id | UUID | FOREIGN KEY, NOT NULL | Reference to the owning user |
| title | VARCHAR(255) | NOT NULL | Task title |
| description | TEXT | NULL | Detailed task description |
| status | VARCHAR(20) | DEFAULT 'pending' | Task status (pending, completed) |
| due_date | TIMESTAMP | NULL | Optional deadline for the task |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Task creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

**Relationships**:
- Many-to-One: Task to User (task.user)

**Validation Rules**:
- user_id must reference a valid user in the users table
- title must be 1-255 characters
- status must be one of: 'pending', 'completed'
- created_at is set automatically on record creation
- updated_at is updated automatically on any record modification

## State Transitions

### Task Status Transitions

```
pending → completed
completed → pending
```

- Tasks start in 'pending' status by default
- Users can change task status to 'completed' or back to 'pending'
- No other status transitions are allowed

## Database Relationships

### User to Tasks (One-to-Many)
- One user can own multiple tasks
- Foreign key constraint from tasks.user_id to users.id
- Cascade delete: When a user is deleted, all their tasks are also deleted
- All queries to tasks table must be filtered by user_id to ensure data isolation

### Referential Integrity
- Foreign key constraint ensures tasks.user_id always points to a valid user
- Database-level enforcement prevents orphaned task records
- Cascade operations maintain data consistency

## Indexes

### User Table Indexes
- `idx_users_email`: Index on email column for fast lookups during authentication
- `idx_users_active`: Index on is_active column for filtering active users

### Task Table Indexes
- `idx_tasks_user_id`: Index on user_id for efficient user-specific queries
- `idx_tasks_status`: Index on status for filtering by task status
- `idx_tasks_due_date`: Index on due_date for sorting and filtering by deadline

## SQLModel Implementation

### User Model Implementation
```python
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime
import uuid

class UserBase(SQLModel):
    email: str = Field(unique=True, nullable=False)
    first_name: Optional[str] = Field(default=None)
    last_name: Optional[str] = Field(default=None)
    is_active: bool = Field(default=True)
    email_verified: bool = Field(default=False)

class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    password_hash: str = Field(nullable=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationship to tasks
    tasks: List["Task"] = Relationship(back_populates="user")

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
```

### Task Model Implementation
```python
from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from datetime import datetime, date
import uuid

class TaskBase(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = Field(default=None)
    status: str = Field(default="pending", regex="^(pending|completed)$")
    due_date: Optional[datetime] = Field(default=None)

class Task(TaskBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="users.id", nullable=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Relationship to user
    user: "User" = Relationship(back_populates="tasks")

class TaskCreate(TaskBase):
    pass

class TaskRead(TaskBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
```

## Data Validation

### Application-Level Validation
- Email format validation using standard regex patterns
- Password strength validation (minimum length, complexity)
- Title length validation (1-255 characters)
- Status value validation (only 'pending' or 'completed')

### Database-Level Validation
- NOT NULL constraints for required fields
- UNIQUE constraints for unique values
- FOREIGN KEY constraints for relationships
- CHECK constraints for value ranges where applicable

## Migration Strategy

### Initial Schema Migration
- Create users table with all specified fields and constraints
- Create tasks table with all specified fields and constraints
- Create indexes for performance optimization
- Set up foreign key relationships

### Future Migration Considerations
- Versioned migration files using Alembic
- Backward compatibility for schema changes
- Data migration procedures for field modifications
- Rollback capabilities for failed migrations