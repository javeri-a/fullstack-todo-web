# API Contract: Authentication Endpoints

**Created**: 2026-01-03
**Feature**: Todo Web Application – Phase II
**Branch**: 001-phase2-todo-app

## Overview

This document defines the API contracts for authentication endpoints in the Todo Web Application – Phase II.

## Registration Endpoint

### POST /api/auth/register

**Description**: Register a new user account

**Request**:
- Method: POST
- Path: /api/auth/register
- Content-Type: application/json
- Headers: 
  - Accept: application/json

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Request Validation**:
- Email must be a valid email format
- Password must meet security requirements (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
- Email must be unique
- All required fields must be present

**Success Response**:
- Status: 201 Created
- Content-Type: application/json
- Body:
```json
{
  "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "created_at": "2026-01-03T10:00:00Z"
}
```

**Error Responses**:
- 400 Bad Request: Validation errors
- 409 Conflict: Email already exists
- 500 Internal Server Error: Server error

## Login Endpoint

### POST /api/auth/login

**Description**: Authenticate user and return JWT token

**Request**:
- Method: POST
- Path: /api/auth/login
- Content-Type: application/json
- Headers: 
  - Accept: application/json

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Request Validation**:
- Email must be a valid email format
- Password must be provided
- User must exist and be active

**Success Response**:
- Status: 200 OK
- Content-Type: application/json
- Body:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 86400
}
```

**Error Responses**:
- 400 Bad Request: Missing fields
- 401 Unauthorized: Invalid credentials
- 403 Forbidden: Account inactive
- 500 Internal Server Error: Server error

## Logout Endpoint

### POST /api/auth/logout

**Description**: Invalidate the current user session

**Request**:
- Method: POST
- Path: /api/auth/logout
- Headers: 
  - Accept: application/json
  - Authorization: Bearer {access_token}

**Success Response**:
- Status: 204 No Content

**Error Responses**:
- 401 Unauthorized: Invalid or expired token
- 500 Internal Server Error: Server error

## Refresh Token Endpoint

### POST /api/auth/refresh

**Description**: Refresh the access token using a refresh token

**Request**:
- Method: POST
- Path: /api/auth/refresh
- Content-Type: application/json
- Headers: 
  - Accept: application/json

**Request Body**:
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response**:
- Status: 200 OK
- Content-Type: application/json
- Body:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 86400
}
```

**Error Responses**:
- 400 Bad Request: Missing refresh token
- 401 Unauthorized: Invalid or expired refresh token
- 500 Internal Server Error: Server error