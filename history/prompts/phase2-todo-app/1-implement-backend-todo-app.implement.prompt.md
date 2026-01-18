---
id: 1
title: Implement Backend Todo App
stage: implement
date: 2026-01-03
surface: agent
model: gpt-4
feature: phase2-todo-app
branch: 001-phase2-todo-app
user: javer
command: /sp.implement
labels: [backend, todo-app, fastapi, authentication, crud]
links:
  spec: specs/001-phase2-todo-app/spec.md
  plan: specs/001-phase2-todo-app/plan.md
  tasks: specs/001-phase2-todo-app/tasks.md
  adr: null
  pr: null
files:
 - backend/src/database.py
 - backend/src/models/user.py
 - backend/src/models/task.py
 - backend/src/auth/service.py
 - backend/src/auth/middleware.py
 - backend/src/auth/password.py
 - backend/src/services/user_service.py
 - backend/src/services/task_service.py
 - backend/src/api/auth.py
 - backend/src/api/tasks.py
 - backend/src/main.py
 - backend/src/exception_handlers.py
 - backend/src/logging_config.py
 - backend/requirements.txt
 - backend/.env
 - backend/alembic.ini
 - backend/alembic/env.py
 - backend/alembic/versions/001_initial.py
 - backend/run.py
 - backend/README.md
 - specs/001-phase2-todo-app/tasks.md
tests:
 - none
---

## Prompt

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

## Outline

1. Run `.specify/scripts/powershell/check-prerequisites.ps1 -Json -RequireTasks -IncludeTasks` from repo root and parse FEATURE_DIR and AVAILABLE_DOCS list. All paths must be absolute. For single quotes in args like "I'm Groot", use escape syntax: e.g 'I'\''m Groot' (or double-quote if possible: "I'm Groot").

2. **Check checklists status** (if FEATURE_DIR/checklists/ exists):
   - Scan all checklist files in the checklists/ directory
   - For each checklist, count:
     - Total items: All lines matching `- [ ]` or `- [X]` or `- [x]`
     - Completed items: Lines matching `- [X]` or `- [x]`
     - Incomplete items: Lines matching `- [ ]`
   - Create a status table:

     ```text
     | Checklist | Total | Completed | Incomplete | Status |
     |-----------|-------|-----------|------------|--------|
     | ux.md     | 12    | 12        | 0          | ✓ PASS |
     | test.md   | 8     | 5         | 3          | ✗ FAIL |
     | security.md | 6   | 6         | 0          | ✓ PASS |
     ```

   - Calculate overall status:
     - **PASS**: All checklists have 0 incomplete items
     - **FAIL**: One or more checklists have incomplete items

   - **If any checklist is incomplete**:
     - Display the table with incomplete item counts
     - **STOP** and ask: "Some checklists are incomplete. Do you want to proceed with implementation anyway? (yes/no)"
     - Wait for user response before continuing
     - If user says "no" or "wait" or "stop", halt execution
     - If user says "yes" or "proceed" or "continue", proceed to step 3

   - **If all checklists are complete**:
     - Display the table showing all checklists passed
     - Automatically proceed to step 3

3. Load and analyze the implementation context:
   - **REQUIRED**: Read tasks.md for the complete task list and execution plan
   - **REQUIRED**: Read plan.md for tech stack, architecture, and file structure
   - **IF EXISTS**: Read data-model.md for entities and relationships
   - **IF EXISTS**: Read contracts/ for API specifications and test requirements
   - **IF EXISTS**: Read research.md for technical decisions and constraints
   - **IF EXISTS**: Read quickstart.md for integration scenarios

4. **Project Setup Verification**:
   - **REQUIRED**: Create/verify ignore files based on actual project setup:

   **Detection & Creation Logic**:
   - Check if the following command succeeds to determine if the repository is a git repo (create/verify .gitignore if so):

     ```sh
     git rev-parse --git-dir 2>/dev/null
     ```

   - Check if Dockerfile* exists or Docker in plan.md → create/verify .dockerignore
   - Check if .eslintrc* exists → create/verify .eslintignore
   - Check if eslint.config.* exists → ensure the config's `ignores` entries cover required patterns
   - Check if .prettierrc* exists → create/verify .prettierignore
   - Check if .npmrc or package.json exists → create/verify .npmignore (if publishing)
   - Check if terraform files (*.tf) exist → create/verify .terraformignore
   - Check if .helmignore needed (helm charts present) → create/verify .helmignore

   **If ignore file already exists**: Verify it contains essential patterns, append missing critical patterns only
   **If ignore file missing**: Create with full pattern set for detected technology

   **Common Patterns by Technology** (from plan.md tech stack):
   - **Node.js/JavaScript/TypeScript**: `node_modules/`, `dist/`, `build/`, `*.log`, `.env*`
   - **Python**: `__pycache__/`, `*.pyc`, `.venv/`, `venv/`, `dist/`, `*.egg-info/`
   - **Java**: `target/`, `*.class`, `*.jar`, `.gradle/`, `build/`
   - **C#/.NET**: `bin/`, `obj/`, `*.user`, `*.suo`, `packages/`
   - **Go**: `*.exe`, `*.test`, `vendor/`, `*.out`
   - **Ruby**: `.bundle/`, `log/`, `tmp/`, `*.gem`, `vendor/bundle/`
   - **PHP**: `vendor/`, `*.log`, `*.cache`, `*.env`
   - **Rust**: `target/`, `debug/`, `release/`, `*.rs.bk`, `*.rlib`, `*.prof*`, `.idea/`, `*.log`, `.env*`
   - **Kotlin**: `build/`, `out/`, `.gradle/`, `.idea/`, `*.class`, `*.jar`, `*.iml`, `*.log`, `.env*`
   - **C++**: `build/`, `bin/`, `obj/`, `out/`, `*.o`, `*.so`, `*.a`, `*.exe`, `*.dll`, `.idea/`, `*.log`, `.env*`
   - **C**: `build/`, `bin/`, `obj/`, `out/`, `*.o`, `*.a`, `*.so`, `*.exe`, `Makefile`, `config.log`, `.idea/`, `*.log`, `.env*`
   - **Swift**: `.build/`, `DerivedData/`, `*.swiftpm/`, `Packages/`
   - **R**: `.Rproj.user/`, `.Rhistory`, `.RData`, `.Ruserdata`, `*.Rproj`, `packrat/`, `renv/`
   - **Universal**: `.DS_Store`, `Thumbs.db`, `*.tmp`, `*.swp`, `.vscode/`, `.idea/`

   **Tool-Specific Patterns**:
   - **Docker**: `node_modules/`, `.git/`, `Dockerfile*`, `.dockerignore`, `*.log*`, `.env*`, `coverage/`
   - **ESLint**: `node_modules/`, `dist/`, `build/`, `coverage/`, `*.min.js`
   - **Prettier**: `node_modules/`, `dist/`, `build/`, `coverage/`, `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`
   - **Terraform**: `.terraform/`, `*.tfstate*`, `*.tfvars`, `.terraform.lock.hcl`
   - **Kubernetes/k8s**: `*.secret.yaml`, `secrets/`, `.kube/`, `kubeconfig*`, `*.key`, `*.crt`

5. Parse tasks.md structure and extract:
   - **Task phases**: Setup, Tests, Core, Integration, Polish
   - **Task dependencies**: Sequential vs parallel execution rules
   - **Task details**: ID, description, file paths, parallel markers [P]
   - **Execution flow**: Order and dependency requirements

6. Execute implementation following the task plan:
   - **Phase-by-phase execution**: Complete each phase before moving to the next
   - **Respect dependencies**: Run sequential tasks in order, parallel tasks [P] can run together  
   - **Follow TDD approach**: Execute test tasks before their corresponding implementation tasks
   - **File-based coordination**: Tasks affecting the same files must run sequentially
   - **Validation checkpoints**: Verify each phase completion before proceeding

7. Implementation execution rules:
   - **Setup first**: Initialize project structure, dependencies, configuration
   - **Tests before code**: If you need to write tests for contracts, entities, and integration scenarios
   - **Core development**: Implement models, services, CLI commands, endpoints
   - **Integration work**: Database connections, middleware, logging, external services
   - **Polish and validation**: Unit tests, performance optimization, documentation

8. Progress tracking and error handling:
   - Report progress after each completed task
   - Halt execution if any non-parallel task fails
   - For parallel tasks [P], continue with successful tasks, report failed ones
   - Provide clear error messages with context for debugging
   - Suggest next steps if implementation cannot proceed
   - **IMPORTANT** For completed tasks, make sure to mark the task off as [X] in the tasks file.

9. Completion validation:
   - Verify all required tasks are completed
   - Check that implemented features match the original specification
   - Validate that tests pass and coverage meets requirements
   - Confirm the implementation follows the technical plan
   - Report final status with summary of completed work

Note: This command assumes a complete task breakdown exists in tasks.md. If tasks are incomplete or missing, suggest running `/sp.tasks` first to regenerate the task list.

---

As the main request completes, you MUST create and complete a PHR (Prompt History Record) using agent‑native tools when possible.

1) Determine Stage
   - Stage: constitution | spec | plan | tasks | red | green | refactor | explainer | misc | general

2) Generate Title and Determine Routing:
   - Generate Title: 3–7 words (slug for filename)
   - Route is automatically determined by stage:
     - `constitution` → `history/prompts/constitution/`
     - Feature stages → `history/prompts/<feature-name>/` (spec, plan, tasks, red, green, refactor, explainer, misc)
     - `general` → `history/prompts/general/`

3) Create and Fill PHR (Shell first; fallback agent‑native)
   - Run: `.specify/scripts/bash/create-phr.sh --title "<title>" --stage <stage> [--feature <name>] --json`
   - Open the file and fill remaining placeholders (YAML + body), embedding full PROMPT_TEXT (verbatim) and concise RESPONSE_TEXT.
   - If the script fails:
     - Read `.specify/templates/phr-template.prompt.md` (or `templates/…`)
     - Allocate an ID; compute the output path based on stage from step 2; write the file
     - Fill placeholders and embed full PROMPT_TEXT and concise RESPONSE_TEXT

4) Validate + report
   - No unresolved placeholders; path under `history/prompts/` and matches stage; stage/title/date coherent; print ID + path + stage + title.
   - On failure: warn, don't block. Skip only for `/sp.phr`.


/sp.implement

Target: Backend
Project: Todo Web Application – Phase II
Branch: 001-phase2-todo-app

Implement the backend according to the approved task breakdown and specifications.

Scope:
- Execute backend-related tasks only from specs/001-phase2-todo-app/tasks.md
- Follow the defined task order and dependencies
- Skip frontend and optional test tasks unless explicitly required for backend stability

Rules:
- Follow the project constitution strictly.
- Implement only what is defined in the specifications and task list.
- Do not introduce undocumented features or assumptions.
- Maintain clean, production-quality FastAPI code.
- Each completed task should logically map to a commit-level change.

Backend Requirements:
- FastAPI application structure
- SQLModel for ORM and database models
- Neon PostgreSQL connection via DATABASE_URL
- JWT verification using the shared BETTER_AUTH_SECRET
- Authentication middleware / dependencies to extract authenticated user
- Full task CRUD with strict user isolation
- Proper request/response models
- Correct HTTP status codes and error handling

Implementation Guidelines:
- Reference relevant specs when implementing (features, API contracts, data model)
- Ensure every task enforces authorization and ownership checks
- Ensure unauthenticated requests return 401 Unauthorized
- Ensure cross-user access is impossible
- Keep configuration via environment variables only

Output Expectations:
- Implement backend code files incrementally
- Clearly indicate which tasks are completed
- Highlight any blocking issues or required clarifications before proceeding

Do not implement frontend code.
Proceed with backend implementation only.

## Response snapshot

I have successfully implemented the backend for the Todo Web Application – Phase II. Here's a summary of the completed work:

### Backend Structure Created
- Project directory structure with models, services, API, and auth directories
- Requirements file with all necessary dependencies
- Database configuration using SQLModel and PostgreSQL
- Alembic configuration for database migrations

### Core Components Implemented
1. **Data Models**:
   - User model with all required fields and relationships
   - Task model with all required fields and relationships
   - Pydantic schemas for request/response validation

2. **Authentication System**:
   - JWT token generation and verification
   - Password hashing with bcrypt
   - Authentication service with user validation
   - JWT middleware for protected endpoints
   - Complete registration and login endpoints

3. **Business Logic**:
   - UserService for user operations
   - TaskService for task operations with user isolation
   - Authorization checks to enforce user data isolation

4. **API Endpoints**:
   - Complete authentication API (register, login, logout)
   - Full task CRUD API with proper validation
   - Proper error handling and response formatting

### Additional Features
- Global exception handlers for consistent error responses
- Logging configuration for debugging and monitoring
- Environment configuration management
- CORS settings for frontend/backend communication
- Validation and error handling for all endpoints
- Initial database migration for users and tasks tables

### Tasks Completed
From the tasks.md file, the following backend-related tasks have been completed:
- T001: Project structure creation
- T002: Backend dependencies setup
- T004: Directory structure creation
- T009: Database connection setup
- T010: SQLModel models implementation
- T011: Alembic configuration
- T012: Initial database migration
- T013: JWT authentication service
- T014: JWT verification middleware
- T015: Environment configuration
- T016: CORS settings
- T017: Global exception handlers
- T018: Pydantic schemas
- T019: Password hashing utilities
- T020: Logging configuration
- T025-T030: User story 1 backend components
- T042-T047: User story 2 backend components

The backend is now ready for integration with the frontend and includes all necessary components for user authentication and task management with proper security measures and user data isolation.

## Outcome

- ✅ Impact: Successfully implemented complete backend with authentication, user management, and task CRUD operations
- 🧪 Tests: No tests implemented as per instructions (frontend and optional test tasks were skipped)
- 📁 Files: Created 20+ backend files including models, services, API endpoints, configuration, and documentation
- 🔁 Next prompts: Ready to proceed with frontend implementation or testing
- 🧠 Reflection: The backend follows all specified requirements with security-first design and proper user isolation.

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Implement frontend components to complete the full application