# API Contracts: Todo Web Application – Phase II

**Feature Branch**: `001-phase2-todo-app`
**Created**: 2026-01-03
**Status**: Draft

## REST API Principles

### Design Philosophy
- Follow RESTful principles for resource-based design
- Use standard HTTP methods (GET, POST, PUT, PATCH, DELETE)
- Use standard HTTP status codes for responses
- Maintain consistency across all endpoints
- Design for discoverability and ease of use

### Resource Naming
- Use plural nouns for resource endpoints (e.g., /api/tasks, /api/users)
- Use lowercase with hyphens for multi-word resources
- Use nested resources when appropriate (e.g., /api/users/{id}/tasks)
- Maintain consistency in resource naming across the API

### Versioning
- API versioning through URI path (e.g., /api/v1/tasks)
- Current version is v1 (assumed as default if not specified)
- Backward compatibility maintained for minor version changes
- Breaking changes require new major version

## Endpoint Responsibilities (Conceptual)

### Authentication Endpoints
- `/api/auth/register` - User registration
- `/api/auth/login` - User authentication
- `/api/auth/logout` - User session termination
- `/api/auth/refresh` - JWT token refresh

### User Management Endpoints
- `/api/users/profile` - Get/update user profile
- `/api/users/sessions` - Manage user sessions

### Task Management Endpoints
- `/api/tasks` - Create and list tasks (GET, POST)
- `/api/tasks/{id}` - Get, update, delete specific task (GET, PUT, PATCH, DELETE)

### Error Reporting Endpoints
- `/api/errors` - Submit error reports (if needed)

## Authentication Requirements for All Routes

### General Rule
- All API endpoints (except authentication endpoints) require valid JWT token
- JWT token must be provided in Authorization header as Bearer token
- Invalid or expired tokens result in 401 Unauthorized response

### Authentication Header Format
```
Authorization: Bearer <JWT_TOKEN>
```

### Token Validation
- Backend validates JWT signature using server secret
- Token expiration checked against current time
- User account status verified (active/inactive)
- Token must have been issued by the system

### Exempt Endpoints
- `/api/auth/register` - No authentication required
- `/api/auth/login` - No authentication required
- `/api/auth/refresh` - Requires refresh token (different mechanism)

## Error Handling Standards

### Standard Error Response Format
```json
{
  "error": {
    "message": "Human-readable error message",
    "code": "Machine-readable error code",
    "timestamp": "ISO 8601 timestamp",
    "path": "Request path that generated the error",
    "status": "HTTP status code"
  }
}
```

### Error Code Categories
- **AUTH_001**: Authentication required
- **AUTH_002**: Invalid credentials
- **AUTH_003**: Token expired
- **AUTH_004**: Invalid token
- **VALIDATION_001**: Validation error
- **RESOURCE_001**: Resource not found
- **RESOURCE_002**: Resource conflict
- **SERVER_001**: Internal server error

### HTTP Status Code Usage
- **200 OK**: Successful GET, PUT, PATCH requests
- **201 Created**: Successful POST request with resource creation
- **204 No Content**: Successful DELETE request
- **400 Bad Request**: Client error, invalid request format
- **401 Unauthorized**: Authentication required or failed
- **403 Forbidden**: Valid authentication but insufficient permissions
- **404 Not Found**: Requested resource does not exist
- **409 Conflict**: Resource conflict (e.g., duplicate email)
- **500 Internal Server Error**: Server-side error

## Authorization Rules

### User Data Isolation
- Users can only access their own resources
- Backend derives user identity from JWT token
- All queries filtered by user_id from JWT
- No cross-user access to resources permitted

### Resource Ownership
- Tasks are owned by the user who created them
- Users can only modify/delete their own tasks
- Ownership verified on every resource operation
- Attempts to access other users' resources result in 404 Not Found (not 403) to prevent data enumeration

### Permission Levels
- **Authenticated User**: Access to own resources
- **Admin User**: Access to system-level operations (if implemented)
- **Anonymous User**: Access only to public endpoints (registration, login)

## Request/Response Standards

### Request Format
- Content-Type: application/json for JSON payloads
- Accept: application/json for JSON responses
- All requests must include valid JWT in Authorization header (except exempt endpoints)

### Response Format
- Content-Type: application/json for all responses
- Consistent field naming across all responses
- Standardized date/time formats (ISO 8601)
- Proper pagination for list responses

### Pagination Standards
For list endpoints that return multiple items:
```json
{
  "data": [/* array of items */],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "total_pages": 5
  }
}
```

## Security Standards

### Rate Limiting
- Authentication endpoints: 5 attempts per minute per IP
- All other endpoints: 100 requests per minute per user
- Exponential backoff after rate limit exceeded

### Input Validation
- All inputs validated at API boundary
- SQL injection prevention through ORM usage
- XSS prevention through proper output encoding
- Size limits on request payloads

### Data Protection
- Sensitive data never logged
- JWT tokens not logged
- PII handled according to privacy standards
- HTTPS enforced for all API communication

## API Documentation Standards

### Inline Documentation
- All endpoints documented with OpenAPI/Swagger
- Request/response schemas defined
- Error codes and meanings documented
- Example requests and responses provided

### Version Compatibility
- API documentation versioned with code
- Breaking changes clearly documented
- Migration guides for version transitions
- Deprecation notices for outdated endpoints