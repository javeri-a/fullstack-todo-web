# System Architecture: Todo Web Application – Phase II

**Feature Branch**: `001-phase2-todo-app`
**Created**: 2026-01-03
**Status**: Draft

## Monorepo Structure

The project follows a monorepo architecture with the following structure:

```
todo-web-application/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Next.js pages
│   │   ├── services/         # API service functions
│   │   └── lib/              # Utility functions
│   ├── public/               # Static assets
│   └── package.json
├── backend/                  # FastAPI application
│   ├── src/
│   │   ├── models/           # SQLModel database models
│   │   ├── services/         # Business logic
│   │   ├── api/              # API route handlers
│   │   └── auth/             # Authentication utilities
│   ├── requirements.txt
│   └── alembic/              # Database migration files
├── specs/                    # All specifications
│   ├── overview.md
│   ├── architecture/
│   ├── features/
│   ├── data/
│   └── api/
├── .specify/                 # Spec-Kit configuration
└── .gitignore
```

## Frontend Responsibilities

### Technology Stack
- **Framework**: Next.js 16+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: Better Auth

### Core Responsibilities
- User interface rendering and interactions
- Form handling and validation
- API communication with backend
- JWT token management
- User session management
- Responsive design implementation
- Client-side error handling

### Authentication Implementation
- User registration and login forms
- JWT token storage in browser (securely)
- Automatic token inclusion in API requests
- Token expiration handling
- Logout functionality

## Backend Responsibilities

### Technology Stack
- **Framework**: Python FastAPI
- **ORM**: SQLModel
- **Database**: Neon Serverless PostgreSQL

### Core Responsibilities
- RESTful API endpoints
- Business logic implementation
- Database operations and transactions
- JWT token validation
- User data isolation
- Request validation and error handling
- Database schema management

### API Structure
- All routes under `/api` prefix
- JWT token verification for all endpoints
- User identity derivation from JWT
- Task ownership enforcement

## Authentication Flow Using JWT

### Registration Flow
1. User submits registration form on frontend
2. Frontend sends registration request to backend
3. Backend validates input and creates user record
4. Backend responds with success confirmation
5. User proceeds to login

### Login Flow
1. User submits login credentials on frontend
2. Frontend sends credentials to backend authentication endpoint
3. Backend verifies credentials against database
4. Backend generates JWT token with user identity
5. Backend returns JWT token to frontend
6. Frontend securely stores JWT token
7. Frontend includes JWT in subsequent API requests

### API Request Flow
1. Frontend makes API request with JWT in Authorization header
2. Backend middleware extracts and validates JWT
3. Backend derives user identity from JWT payload
4. Backend enforces user permissions and data isolation
5. Backend processes request and returns response
6. Frontend handles response or error

## Data Flow Between Components

### Frontend to Backend
- User input from forms
- API requests with JWT authentication
- Request parameters and payloads

### Backend to Database
- SQLModel queries and operations
- Transaction management
- Connection pooling to Neon PostgreSQL

### Backend to Frontend
- JSON responses with requested data
- Authentication tokens
- Error messages and validation feedback

### Database to Backend
- Query results
- Transaction confirmations
- Error responses

## Security Considerations

### Data Protection
- All sensitive data encrypted in transit (HTTPS)
- JWT tokens signed with secure secrets
- User passwords hashed using industry-standard algorithms
- SQL injection prevention through ORM usage

### Access Control
- JWT token validation on every request
- User data isolation at the database level
- Role-based access control where applicable
- Rate limiting for API endpoints

## Scalability Considerations

### Horizontal Scaling
- Stateless backend design
- Database connection pooling
- CDN for static assets
- Load balancing support

### Performance Optimization
- Database indexing strategies
- API response caching
- Frontend asset optimization
- Database query optimization