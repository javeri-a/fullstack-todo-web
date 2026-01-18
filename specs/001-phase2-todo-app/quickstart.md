# Quickstart Guide: Todo Web Application – Phase II

**Created**: 2026-01-03
**Feature**: Todo Web Application – Phase II
**Branch**: 001-phase2-todo-app

## Overview

This quickstart guide provides instructions for setting up and running the Todo Web Application – Phase II, a full-stack, multi-user web application with Next.js frontend and FastAPI backend.

## Prerequisites

- Node.js 18+ for frontend development
- Python 3.11+ for backend development
- PostgreSQL (or Neon Serverless PostgreSQL for cloud deployment)
- Git for version control
- npm or yarn for frontend package management
- pip for Python package management

## Environment Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd todo-web-application
```

### 2. Backend Setup

#### Create Python Virtual Environment
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

#### Install Backend Dependencies
```bash
pip install -r requirements.txt
```

#### Set Environment Variables
Create a `.env` file in the backend directory:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/todo_app
JWT_SECRET=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
```

### 3. Frontend Setup

#### Install Frontend Dependencies
```bash
cd frontend
npm install
# or
yarn install
```

#### Set Frontend Environment Variables
Create a `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_JWT_SECRET=your-super-secret-jwt-key-here
```

## Database Setup

### 1. Initialize Database
```bash
cd backend
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

### 2. Run Database Migrations
```bash
alembic upgrade head
```

## Running the Application

### 1. Start the Backend Server
```bash
cd backend
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Start the Frontend Development Server
```bash
cd frontend
npm run dev
# or
yarn dev
```

### 3. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Backend Documentation: http://localhost:8000/docs

## API Testing

### 1. Register a New User
```bash
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

### 2. Login to Get JWT Token
```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

### 3. Create a Task
```bash
curl -X POST "http://localhost:8000/api/tasks" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "title": "Complete project",
    "description": "Finish the project by end of week"
  }'
```

## Development Workflow

### Backend Development
1. Make changes to backend code in `backend/src/`
2. The server will automatically reload due to `--reload` flag
3. Test API endpoints using the documentation at `/docs`

### Frontend Development
1. Make changes to frontend code in `frontend/src/`
2. The development server will automatically reload
3. Access the application at `http://localhost:3000`

## Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
# or
yarn test
```

## Deployment

### Backend Deployment
1. Ensure environment variables are properly set for the target environment
2. Run database migrations in the target environment
3. Deploy the FastAPI application to your preferred hosting platform

### Frontend Deployment
1. Build the frontend application:
   ```bash
   npm run build
   # or
   yarn build
   ```
2. Deploy the built application to your preferred hosting platform (Vercel, Netlify, etc.)

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check database URL in environment variables
   - Ensure database user has proper permissions

2. **Authentication Issues**
   - Verify JWT secret is the same in frontend and backend
   - Check that tokens are properly included in requests
   - Ensure token expiration is handled correctly

3. **Frontend-Backend Communication**
   - Verify API URL is correctly set in frontend environment
   - Check CORS settings in backend
   - Ensure backend server is running

### Useful Commands

- Check backend API status: `curl http://localhost:8000/health`
- Run backend tests: `cd backend && pytest`
- Run frontend tests: `cd frontend && npm test`
- Format backend code: `cd backend && black . && isort .`
- Format frontend code: `cd frontend && npm run format`