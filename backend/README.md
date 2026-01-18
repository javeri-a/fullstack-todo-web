# Todo Web Application - Phase II Backend

This is the backend component of the Todo Web Application - Phase II, built with FastAPI and SQLModel.

## Features

- User registration and authentication with JWT tokens
- Task management with CRUD operations
- User data isolation
- RESTful API design
- PostgreSQL database with SQLModel ORM

## Tech Stack

- Python 3.11+
- FastAPI
- SQLModel
- PostgreSQL
- Alembic for migrations
- JWT for authentication
- Bcrypt for password hashing

## Setup

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Run database migrations:
   ```bash
   alembic upgrade head
   ```

4. Start the development server:
   ```bash
   python run.py
   ```

## API Documentation

After starting the server, visit `http://localhost:8000/docs` for interactive API documentation.

## Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/logout` - Logout (client-side token invalidation)

### Tasks
- `GET /api/tasks` - Get all tasks for authenticated user
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/{task_id}` - Get a specific task
- `PUT /api/tasks/{task_id}` - Update a specific task
- `DELETE /api/tasks/{task_id}` - Delete a specific task

## Environment Variables

- `DATABASE_URL`: PostgreSQL database connection string
- `BETTER_AUTH_SECRET`: Secret key for JWT signing
- `JWT_ALGORITHM`: Algorithm for JWT (default: HS256)
- `JWT_EXPIRATION_HOURS`: JWT expiration time in hours (default: 24)
- `PORT`: Port to run the server on (default: 8000)
- `HOST`: Host to run the server on (default: 0.0.0.0)