<!--
Sync Impact Report:
- Version change: N/A (initial version) → 1.0.0
- Added sections: All principles and sections for Todo Web Application
- Templates requiring updates: N/A (initial constitution)
- No existing templates to update as this is the first version
- No deferred placeholders
-->
# Todo Web Application – Phase II Constitution

## Core Principles

### I. Spec-Driven Development (NON-NEGOTIABLE)
All development must be spec-driven using Spec-Kit Plus. No manual coding is allowed. All implementation must follow the workflow: Write or update specification → Generate plan → Break into tasks → Implement → Iterate. Specifications are the single source of truth.

### II. Security-First Design
Authentication is handled on the frontend using Better Auth. JWT tokens must be issued on login. All backend API endpoints must require a valid JWT token. JWT tokens must be verified in the FastAPI backend using a shared secret. All API responses must be scoped to the authenticated user. Cross-user data access is strictly forbidden.

### III. Test-First (NON-NEGOTIABLE)
TDD mandatory: Tests written → User approved → Tests fail → Then implement; Red-Green-Refactor cycle strictly enforced.

### IV. RESTful API Design
All routes must be under /api. All endpoints require Authorization: Bearer <JWT>. User identity must be derived from the JWT, not trusted from client input. Task ownership must be enforced on every operation.

### V. Full-Stack Architecture
Frontend: Next.js 16+ (App Router), TypeScript, Tailwind CSS, Better Auth. Backend: Python FastAPI, SQLModel (ORM), Neon Serverless PostgreSQL. This is a monorepo with frontend code in /frontend, backend code in /backend, and all specifications in /specs.

### VI. Persistent Data Management
Database schema changes must be reflected in specs before implementation. SQLModel must be used for all database models and queries. Tasks must be associated with a user_id. Persistent storage using Neon PostgreSQL.

## Technology Stack Requirements
Frontend: Next.js 16+ (App Router), TypeScript, Tailwind CSS, Better Auth. Backend: Python FastAPI, SQLModel (ORM), Neon Serverless PostgreSQL. All specifications live in /specs. Spec-Kit configuration lives in /.specify. CLAUDE.md files provide agent instructions at root and subproject levels.

## Development Workflow
Always read relevant specs before implementing. If specs are missing or unclear, request clarification or spec updates. Never implement features that are not defined in specs. Prefer correctness, security, and clarity over speed. All development follows the Phase II goal of transforming a Phase I in-memory Python console todo app into a full-stack, multi-user web application using strict spec-driven, agentic development.

## Governance
This constitution supersedes all other practices. Amendments require documentation, approval, and migration plan. All PRs/reviews must verify compliance. Complexity must be justified. Use project documentation for runtime development guidance.

**Version**: 1.0.0 | **Ratified**: 2026-01-03 | **Last Amended**: 2026-01-03
