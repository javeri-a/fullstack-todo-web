"""Initial migration for users and tasks tables

Revision ID: 001_initial
Revises: 
Create Date: 2026-01-03 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
import sqlmodel
import uuid

# revision identifiers, used by Alembic.
revision = '001_initial'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create users table
    op.create_table('user',
        sa.Column('id', sqlmodel.sql.sqltypes.GUID(), 
                  server_default=sa.text('uuid_generate_v4()'), 
                  nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('password_hash', sa.String(), nullable=False),
        sa.Column('first_name', sa.String(), nullable=True),
        sa.Column('last_name', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, 
                  server_default=sa.text('true')),
        sa.Column('email_verified', sa.Boolean(), nullable=False, 
                  server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(), nullable=False, 
                  server_default=sa.text('CURRENT_TIMESTAMP')),
        sa.Column('updated_at', sa.DateTime(), nullable=False, 
                  server_default=sa.text('CURRENT_TIMESTAMP')),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )

    # Create tasks table
    op.create_table('task',
        sa.Column('id', sqlmodel.sql.sqltypes.GUID(), 
                  server_default=sa.text('uuid_generate_v4()'), 
                  nullable=False),
        sa.Column('title', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('status', sa.String(), nullable=False, 
                  server_default='pending'),
        sa.Column('due_date', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False, 
                  server_default=sa.text('CURRENT_TIMESTAMP')),
        sa.Column('updated_at', sa.DateTime(), nullable=False, 
                  server_default=sa.text('CURRENT_TIMESTAMP')),
        sa.Column('user_id', sqlmodel.sql.sqltypes.GUID(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['user.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

    # Create indexes
    op.create_index('idx_users_email', 'user', ['email'], unique=True)
    op.create_index('idx_users_active', 'user', ['is_active'], unique=False)
    op.create_index('idx_tasks_user_id', 'task', ['user_id'], unique=False)
    op.create_index('idx_tasks_status', 'task', ['status'], unique=False)
    op.create_index('idx_tasks_due_date', 'task', ['due_date'], unique=False)


def downgrade() -> None:
    # Drop indexes
    op.drop_index('idx_tasks_due_date', table_name='task')
    op.drop_index('idx_tasks_status', table_name='task')
    op.drop_index('idx_tasks_user_id', table_name='task')
    op.drop_index('idx_users_active', table_name='user')
    op.drop_index('idx_users_email', table_name='user')

    # Drop tables
    op.drop_table('task')
    op.drop_table('user')