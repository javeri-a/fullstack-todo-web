# Database Schema: Todo Web Application – Phase II

**Feature Branch**: `001-phase2-todo-app`
**Created**: 2026-01-03
**Status**: Draft

## User Entity Definition

### Table: users
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, NOT NULL | Unique identifier for the user |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User's email address |
| password_hash | VARCHAR(255) | NOT NULL | Hashed password using bcrypt or similar |
| first_name | VARCHAR(100) | NULL | User's first name |
| last_name | VARCHAR(100) | NULL | User's last name |
| is_active | BOOLEAN | DEFAULT TRUE | Whether the account is active |
| email_verified | BOOLEAN | DEFAULT FALSE | Whether the email has been verified |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Account creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

### Indexes
- `idx_users_email`: Index on email column for fast lookups during authentication
- `idx_users_active`: Index on is_active column for filtering active users

### Constraints
- Email must be unique across all users
- Email must follow standard email format (validated at application level)
- Password must be hashed before storage
- created_at is set automatically on record creation
- updated_at is updated automatically on any record modification

## Task Entity Definition

### Table: tasks
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, NOT NULL | Unique identifier for the task |
| user_id | UUID | FOREIGN KEY, NOT NULL | Reference to the owning user |
| title | VARCHAR(255) | NOT NULL | Task title |
| description | TEXT | NULL | Detailed task description |
| status | VARCHAR(20) | DEFAULT 'pending' | Task status (pending, completed) |
| due_date | TIMESTAMP | NULL | Optional deadline for the task |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Task creation timestamp |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

### Indexes
- `idx_tasks_user_id`: Index on user_id for efficient user-specific queries
- `idx_tasks_status`: Index on status for filtering by task status
- `idx_tasks_due_date`: Index on due_date for sorting and filtering by deadline

### Constraints
- user_id must reference a valid user in the users table
- title must be 1-255 characters
- status must be one of: 'pending', 'completed'
- created_at is set automatically on record creation
- updated_at is updated automatically on any record modification

## Relationships

### User to Tasks (One-to-Many)
- One user can own multiple tasks
- Foreign key constraint from tasks.user_id to users.id
- Cascade delete: When a user is deleted, all their tasks are also deleted
- All queries to tasks table must be filtered by user_id to ensure data isolation

### Referential Integrity
- Foreign key constraint ensures tasks.user_id always points to a valid user
- Database-level enforcement prevents orphaned task records
- Cascade operations maintain data consistency

## Required Fields and Constraints

### User Constraints
- Email uniqueness enforced at database level
- Email format validation at application level
- Password hashing required before database insertion
- Account activation status defaults to active

### Task Constraints
- Title is required and must be between 1-255 characters
- Status defaults to 'pending' if not specified
- Task must be associated with a valid user
- User isolation enforced through user_id foreign key

## Persistence Rules Using SQLModel and PostgreSQL

### SQLModel Usage
- All database models defined using SQLModel classes
- Type hints used for all model properties
- Automatic schema generation from model definitions
- Relationship definitions using SQLModel's relationship system

### PostgreSQL-Specific Features
- UUID primary keys using PostgreSQL's UUID extension
- Timestamps with timezone information
- Efficient indexing for common query patterns
- Connection pooling through Neon Serverless PostgreSQL

### Data Integrity
- Database-level constraints enforce data integrity
- Application-level validation before database operations
- Transaction management for complex operations
- ACID compliance for all database operations

### Migration Strategy
- Alembic used for database schema migrations
- Versioned migration files for tracking changes
- Automated migration scripts for deployment
- Rollback capabilities for failed migrations

## Additional Considerations

### Performance
- Proper indexing on frequently queried columns
- Efficient query patterns to minimize database load
- Connection pooling to handle concurrent requests
- Query optimization for common user operations

### Security
- No sensitive data stored in plain text
- Proper access controls at the application level
- SQL injection prevention through ORM usage
- Data isolation between users enforced at database level