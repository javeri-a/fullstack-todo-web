# Task CRUD Operations: Todo Web Application – Phase II

**Feature Branch**: `001-phase2-todo-app`
**Created**: 2026-01-03
**Status**: Draft

## Create Task Behavior

### Functionality
- Users can create new tasks with title, description, and optional due date
- Tasks are associated with the authenticated user
- System validates required fields before creation
- Created task is immediately available to the user

### Request Format
- **Endpoint**: `POST /api/tasks`
- **Authorization**: JWT token required in Authorization header
- **Content-Type**: application/json
- **Body**: 
  ```json
  {
    "title": "Task title (required)",
    "description": "Task description (optional)",
    "due_date": "ISO 8601 date string (optional)"
  }
  ```

### Response Format
- **Success**: 201 Created with created task object
- **Error**: 400 Bad Request for validation errors, 401 Unauthorized for invalid token

### Validation Rules
- Title is required and must be 1-255 characters
- Description is optional and limited to 1000 characters
- Due date must be a valid ISO 8601 date string if provided
- User must be authenticated to create tasks

## Read Task Behavior

### Functionality
- Users can retrieve their own tasks
- Users cannot access tasks belonging to other users
- System returns paginated results for large datasets
- Users can filter and sort tasks

### Request Format
- **Endpoint**: `GET /api/tasks` (list all) or `GET /api/tasks/{task_id}` (single task)
- **Authorization**: JWT token required in Authorization header
- **Query Parameters** (for list):
  - `limit`: Number of tasks to return (default: 20, max: 100)
  - `offset`: Number of tasks to skip (default: 0)
  - `status`: Filter by task status (optional: pending, completed)
  - `sort`: Sort order (optional: created_at, due_date, title)

### Response Format
- **Success**: 200 OK with task object(s)
- **Error**: 401 Unauthorized for invalid token, 404 Not Found for non-existent task

### Validation Rules
- User must be authenticated to read tasks
- Users can only access their own tasks
- Task ID must be valid for single task retrieval

## Update Task Behavior

### Functionality
- Users can modify their own tasks
- Users cannot update tasks belonging to other users
- System validates updated data before modification
- Updated task reflects changes immediately

### Request Format
- **Endpoint**: `PUT /api/tasks/{task_id}` or `PATCH /api/tasks/{task_id}`
- **Authorization**: JWT token required in Authorization header
- **Content-Type**: application/json
- **Body**: 
  ```json
  {
    "title": "Updated task title (optional)",
    "description": "Updated task description (optional)",
    "due_date": "Updated ISO 8601 date string (optional)",
    "status": "Task status (optional: pending, completed)"
  }
  ```

### Response Format
- **Success**: 200 OK with updated task object
- **Error**: 400 Bad Request for validation errors, 401 Unauthorized for invalid token, 404 Not Found for non-existent task

### Validation Rules
- User must be authenticated to update tasks
- User must own the task being updated
- Task ID must be valid
- Updated fields must pass validation rules

## Delete Task Behavior

### Functionality
- Users can delete their own tasks
- Users cannot delete tasks belonging to other users
- Deletion is permanent and cannot be undone
- System confirms deletion with appropriate response

### Request Format
- **Endpoint**: `DELETE /api/tasks/{task_id}`
- **Authorization**: JWT token required in Authorization header

### Response Format
- **Success**: 204 No Content
- **Error**: 401 Unauthorized for invalid token, 404 Not Found for non-existent task

### Validation Rules
- User must be authenticated to delete tasks
- User must own the task being deleted
- Task ID must be valid

## Task Ownership and User Isolation

### Ownership Rules
- Each task is associated with a single user via user_id
- Users can only create, read, update, or delete their own tasks
- Backend enforces ownership through JWT-derived user identity
- No cross-user access to tasks is permitted

### Isolation Implementation
- Database queries filtered by user_id derived from JWT
- Authorization checks performed on each task operation
- API responses only include tasks belonging to authenticated user
- Error responses do not reveal existence of other users' tasks

## Required Request/Response Behavior

### Standard Request Headers
- `Authorization: Bearer <JWT_TOKEN>` required for all endpoints
- `Content-Type: application/json` for POST, PUT, PATCH requests

### Standard Response Headers
- `Content-Type: application/json` for all responses with content
- Appropriate HTTP status codes for success/error conditions

### Error Response Format
```json
{
  "error": "Error message",
  "code": "Error code",
  "timestamp": "ISO 8601 timestamp"
}
```

## Validation Rules

### Common Validation
- All requests must include valid JWT token
- Task IDs must be valid identifiers
- Request bodies must be valid JSON
- Required fields must be present and valid

### Field-Specific Validation
- Title: 1-255 characters, required
- Description: 0-1000 characters, optional
- Due date: Valid ISO 8601 format, optional
- Status: Must be one of allowed values (pending, completed)

## Acceptance Criteria

### Create Task
- [ ] User can create a new task with valid data
- [ ] System returns 201 Created with the new task
- [ ] Created task is associated with the authenticated user
- [ ] System rejects invalid data with 400 Bad Request
- [ ] System rejects unauthenticated requests with 401 Unauthorized

### Read Task
- [ ] User can retrieve their own tasks
- [ ] User cannot access other users' tasks
- [ ] System returns 200 OK with task data
- [ ] System returns 404 Not Found for non-existent tasks
- [ ] System rejects unauthenticated requests with 401 Unauthorized

### Update Task
- [ ] User can update their own tasks
- [ ] User cannot update other users' tasks
- [ ] System returns 200 OK with updated task
- [ ] System rejects invalid data with 400 Bad Request
- [ ] System rejects unauthenticated requests with 401 Unauthorized

### Delete Task
- [ ] User can delete their own tasks
- [ ] User cannot delete other users' tasks
- [ ] System returns 204 No Content on successful deletion
- [ ] System rejects unauthenticated requests with 401 Unauthorized