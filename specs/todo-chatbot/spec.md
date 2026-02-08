# Todo AI Chatbot Specification

## Objective
Create an AI-powered chatbot interface for managing todos through natural language using MCP (Model Context Protocol) server architecture and using Claude Code and Spec-Kit Plus.

## Requirements
- Implement conversational interface for all Basic Level features
- Use OpenAI Agents SDK for AI logic
- Build MCP server with Official MCP SDK that exposes task operations as tools
- Stateless chat endpoint that persists conversation state to database
- AI agents use MCP tools to manage tasks. The MCP tools will also be stateless and will store state in the database.

## Technology Stack
- Frontend: OpenAI ChatKit
- Backend: Python FastAPI
- AI Framework: OpenAI Agents SDK
- MCP Server: Official MCP SDK
- ORM: SQLModel
- Database: Neon Serverless PostgreSQL
- Authentication: Better Auth

## Database Models
- Task: user_id, id, title, description, completed, created_at, updated_at
- Conversation: user_id, id, created_at, updated_at
- Message: user_id, id, conversation_id, role (user/assistant), content, created_at

## Chat API Endpoint
- Method: POST
- Endpoint: /api/{user_id}/chat
- Request: conversation_id (optional), message (required)
- Response: conversation_id, response, tool_calls

## MCP Tools Specification
- add_task: Create a new task
- list_tasks: Retrieve tasks from the list
- complete_task: Mark a task as complete
- delete_task: Remove a task from the list
- update_task: Modify task title or description

## Agent Behavior Specification
- Task Creation: When user mentions adding/creating/remembering something, use add_task
- Task Listing: When user asks to see/show/list tasks, use list_tasks with appropriate filter
- Task Completion: When user says done/complete/finished, use complete_task
- Task Deletion: When user says delete/remove/cancel, use delete_task
- Task Update: When user says change/update/rename, use update_task
- Confirmation: Always confirm actions with friendly response
- Error Handling: Gracefully handle task not found and other errors

## Natural Language Commands
The chatbot should understand and respond to various commands like adding tasks, showing tasks, marking as complete, deleting tasks, etc.