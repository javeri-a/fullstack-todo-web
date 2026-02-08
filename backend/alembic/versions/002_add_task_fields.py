"""Add priority, category, and due_date fields to Task model

Revision ID: 002_add_task_fields
Revises: 001_initial
Create Date: 2026-01-27 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import sqlite

# revision identifiers, used by Alembic.
revision = '002_add_task_fields'
down_revision = '001_initial'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add new columns to the task table (existing from initial migration)
    op.add_column('task', sa.Column('priority', sa.String(), server_default='medium'))
    op.add_column('task', sa.Column('category', sa.String(), server_default='General'))
    op.add_column('task', sa.Column('due_date', sa.DateTime(timezone=True)))


def downgrade() -> None:
    # Remove the columns from the task table
    op.drop_column('task', 'priority')
    op.drop_column('task', 'category')
    op.drop_column('task', 'due_date')