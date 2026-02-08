from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel
import uuid


class TaskBase(SQLModel):
    title: str
    description: Optional[str] = None
    status: str = "pending"  # Changed from completed to status to match the migration
    priority: Optional[str] = "medium"  # low, medium, high
    category: Optional[str] = "General"
    due_date: Optional[datetime] = None
    user_id: str


class Task(TaskBase, table=True):
    __tablename__ = "task"  # Changed to match the actual table name in the database

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)  # Use UUID string consistently
    user_id: str = Field(index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ConversationBase(SQLModel):
    user_id: str


class Conversation(ConversationBase, table=True):
    __tablename__ = "conversations"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class MessageBase(SQLModel):
    conversation_id: int
    role: str  # 'user' or 'assistant'
    content: str
    user_id: str


class Message(MessageBase, table=True):
    __tablename__ = "messages"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    conversation_id: int = Field(foreign_key="conversations.id", index=True)
    role: str = Field(regex="^(user|assistant)$")  # 'user' or 'assistant'
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)