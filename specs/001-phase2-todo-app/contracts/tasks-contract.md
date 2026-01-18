# API Contract: Task Management Endpoints

**Created**: 2026-01-03
**Feature**: Todo Web Application – Phase II
**Branch**: 001-phase2-todo-app

## Overview

This document defines the API contracts for task management endpoints in the Todo Web Application – Phase II.

## Create Task Endpoint

### POST /api/tasks

**Description**: Create a new task for the authenticated user

**Request**:
- Method: POST
- Path: /api/tasks
- Content-Type: application/json
- Headers: 
  - Accept: application/json
  - Authorization: Bearer {access_token}

**Request Body**:
```json
{
  "title": "Complete project proposal",
  "description": "Finish the project proposal document and send for review",
  "due_date": "2026-01-10T10:00:00Z"
}
```

**Request Validation**:
- Title is required and must be 1-255 characters
- Description is optional and limited to 1000 characters
- Due date must be a valid ISO 8601 date string if provided
- User must be authenticated

**Success Response**:
- Status: 201 Created
- Content-Type: application/json
- Body:
```json
{
  "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "title": "Complete project proposal",
  "description": "Finish the project proposal document and send for review",
  "status": "pending",
  "due_date": "2026-01-10T10:00:00Z",
  "user_id": "b2c3d4e5-f678-9012-3456-7890abcdef12",
  "created_at": "2026-01-03T10:00:00Z",
  "updated_at": "2026-01-03T10:00:00Z"
}
```

**Error Responses**:
- 400 Bad Request: Validation errors
- 401 Unauthorized: Invalid or expired token
- 500 Internal Server Error: Server error

## List Tasks Endpoint

### GET /api/tasks

**Description**: Retrieve a list of tasks for the authenticated user

**Request**:
- Method: GET
- Path: /api/tasks
- Headers: 
  - Accept: application/json
  - Authorization: Bearer {access_token}
- Query Parameters:
  - limit (integer, optional, default: 20, max: 100)
  - offset (integer, optional, default: 0)
  - status (string, optional, values: pending, completed)
  - sort (string, optional, values: created_at, due_date, title)

**Success Response**:
- Status: 200 OK
- Content-Type: application/json
- Body:
```json
{
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "title": "Complete project proposal",
      "description": "Finish the project proposal document and send for review",
      "status": "pending",
      "due_date": "2026-01-10T10:00:00Z",
      "user_id": "b2c3d4e5-f678-9012-3456-7890abcdef12",
      "created_at": "2026-01-03T10:00:00Z",
      "updated_at": "2026-01-03T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "total_pages": 1
  }
}
```

**Error Responses**:
- 401 Unauthorized: Invalid or expired token
- 500 Internal Server Error: Server error

## Get Task Endpoint

### GET /api/tasks/{task_id}

**Description**: Retrieve a specific task for the authenticated user

**Request**:
- Method: GET
- Path: /api/tasks/{task_id}
- Headers: 
  - Accept: application/json
  - Authorization: Bearer {access_token}

**Path Parameters**:
- task_id (string, required): UUID of the task to retrieve

**Success Response**:
- Status: 200 OK
- Content-Type: application/json
- Body:
```json
{
  "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "title": "Complete project proposal",
  "description": "Finish the project proposal document and send for review",
  "status": "pending",
  "due_date": "2026-01-10T10:00:00Z",
  "user_id": "b2c3d4e5-f678-9012-3456-7890abcdef12",
  "created_at": "2026-01-03T10:00:00Z",
  "updated_at": "2026-01-03T10:00:00Z"
}
```

**Error Responses**:
- 401 Unauthorized: Invalid or expired token
- 404 Not Found: Task not found (or belongs to another user)
- 500 Internal Server Error: Server error

## Update Task Endpoint

### PUT /api/tasks/{task_id}

**Description**: Update a specific task for the authenticated user

**Request**:
- Method: PUT
- Path: /api/tasks/{task_id}
- Content-Type: application/json
- Headers: 
  - Accept: application/json
  - Authorization: Bearer {access_token}

**Path Parameters**:
- task_id (string, required): UUID of the task to update

**Request Body**:
```json
{
  "title": "Complete project proposal",
  "description": "Finish the project proposal document and send for review",
  "status": "completed",
  "due_date": "2026-01-10T10:00:00Z"
}
```

**Request Validation**:
- Task ID must be valid
- User must be authenticated
- User must own the task
- Updated fields must pass validation rules

**Success Response**:
- Status: 200 OK
- Content-Type: application/json
- Body:
```json
{
  "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "title": "Complete project proposal",
  "description": "Finish the project proposal document and send for review",
  "status": "completed",
  "due_date": "2026-01-10T10:00:00Z",
  "user_id": "b2c3d4e5-f678-9012-3456-7890abcdef12",
  "created_at": "2026-01-03T10:00:00Z",
  "updated_at": "2026-01-03T11:00:00Z"
}
```

**Error Responses**:
- 400 Bad Request: Validation errors
- 401 Unauthorized: Invalid or expired token
- 404 Not Found: Task not found (or belongs to another user)
- 500 Internal Server Error: Server error

## Delete Task Endpoint

### DELETE /api/tasks/{task_id}

**Description**: Delete a specific task for the authenticated user

**Request**:
- Method: DELETE
- Path: /api/tasks/{task_id}
- Headers: 
  - Accept: application/json
  - Authorization: Bearer {access_token}

**Path Parameters**:
- task_id (string, required): UUID of the task to delete

**Success Response**:
- Status: 204 No Content

**Error Responses**:
- 401 Unauthorized: Invalid or expired token
- 404 Not Found: Task not found (or belongs to another user)
- 500 Internal Server Error: Server error