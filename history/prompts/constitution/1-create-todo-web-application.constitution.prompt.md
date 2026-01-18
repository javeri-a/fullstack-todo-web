---
id: 1
title: Create Todo Web Application
stage: constitution
date: 2026-01-03
surface: agent
model: gpt-4
feature: none
branch: main
user: javer
command: /sp.constitution
labels: [constitution, todo-app, full-stack]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - .specify/memory/constitution.md
tests:
 - none
---

## Prompt

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

## Outline

You are updating the project constitution at `.specify/memory/constitution.md`. This file is a TEMPLATE containing placeholder tokens in square brackets (e.g. `[PROJECT_NAME]`, `[PRINCIPLE_1_NAME]`). Your job is to (a) collect/derive concrete values, (b) fill the template precisely, and (c) propagate any amendments across dependent artifacts.

Follow this execution flow:

1. Load the existing constitution template at `.specify/memory/constitution.md`.
   - Identify every placeholder token of the form `[ALL_CAPS_IDENTIFIER]`.
   **IMPORTANT**: The user might require less or more principles than the ones used in the template. If a number is specified, respect that - follow the general template. You will update the doc accordingly.

2. Collect/derive values for placeholders:
   - If user input (conversation) supplies a value, use it.
   - Otherwise infer from existing repo context (README, docs, prior constitution versions if embedded).
   - For governance dates: `RATIFICATION_DATE` is the original adoption date (if unknown ask or mark TODO), `LAST_AMENDED_DATE` is today if changes are made, otherwise keep previous.
   - `CONSTITUTION_VERSION` must increment according to semantic versioning rules:
     - MAJOR: Backward incompatible governance/principle removals or redefinitions.
     - MINOR: New principle/section added or materially expanded guidance.
     - PATCH: Clarifications, wording, typo fixes, non-semantic refinements.
   - If version bump type ambiguous, propose reasoning before finalizing.

3. Draft the updated constitution content:
   - Replace every placeholder with concrete text (no bracketed tokens left except intentionally retained template slots that the project has chosen not to define yet—explicitly justify any left).
   - Preserve heading hierarchy and comments can be removed once replaced unless they still add clarifying guidance.
   - Ensure each Principle section: succinct name line, paragraph (or bullet list) capturing non‑negotiable rules, explicit rationale if not obvious.
   - Ensure Governance section lists amendment procedure, versioning policy, and compliance review expectations.

4. Consistency propagation checklist (convert prior checklist into active validations):
   - Read `.specify/templates/plan-template.md` and ensure any "Constitution Check" or rules align with updated principles.
   - Read `.specify/templates/spec-template.md` for scope/requirements alignment—update if constitution adds/removes mandatory sections or constraints.
   - Read `.specify/templates/tasks-template.md` and ensure task categorization reflects new or removed principle-driven task types (e.g., observability, versioning, testing discipline).
   - Read each command file in `.specify/templates/commands/*.md` (including this one) to verify no outdated references (agent-specific names like CLAUDE only) remain when generic guidance is required.
   - Read any runtime guidance docs (e.g., `README.md`, `docs/quickstart.md`, or agent-specific guidance files if present). Update references to principles changed.

5. Produce a Sync Impact Report (prepend as an HTML comment at top of the constitution file after update):
   - Version change: old → new
   - List of modified principles (old title → new title if renamed)
   - Added sections
   - Removed sections
   - Templates requiring updates (✅ updated / ⚠ pending) with file paths
   - Follow-up TODOs if any placeholders intentionally deferred.

6. Validation before final output:
   - No remaining unexplained bracket tokens.
   - Version line matches report.
   - Dates ISO format YYYY-MM-DD.
   - Principles are declarative, testable, and free of vague language ("should" → replace with MUST/SHOULD rationale where appropriate).

7. Write the completed constitution back to `.specify/memory/constitution.md` (overwrite).

8. Output a final summary to the user with:
   - New version and bump rationale.
   - Any files flagged for manual follow-up.
   - Suggested commit message (e.g., `docs: amend constitution to vX.Y.Z (principle additions + governance update)`).

Formatting & Style Requirements:

- Use Markdown headings exactly as in the template (do not demote/promote levels).
- Wrap long rationale lines to keep readability (<100 chars ideally) but do not hard enforce with awkward breaks.
- Keep a single blank line between sections.
- Avoid trailing whitespace.

If the user supplies partial updates (e.g., only one principle revision), still perform validation and version decision steps.

If critical info missing (e.g., ratification date truly unknown), insert `TODO(<FIELD_NAME>): explanation` and include in the Sync Impact Report under deferred items.

Do not create a new template; always operate on the existing `.specify/memory/constitution.md` file.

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


/sp.constitution

Project Name: Todo Web Application – Phase II

Purpose:
This project is Phase II of a multi-phase hackathon todo application.
The goal is to transform a Phase I in-memory Python console todo app into a full-stack, multi-user web application using strict spec-driven, agentic development.

Development Philosophy:
- All development must be spec-driven using Spec-Kit Plus.
- No manual coding is allowed.
- All implementation must follow the workflow:
  Write or update specification → Generate plan → Break into tasks → Implement → Iterate.
- Specifications are the single source of truth.

Current Phase:
Phase II – Full-Stack Web Application

Technology Stack:
Frontend:
- Next.js 16+ (App Router)
- TypeScript
- Tailwind CSS
- Better Auth (authentication)

Backend:
- Python FastAPI
- SQLModel (ORM)
- Neon Serverless PostgreSQL

Authentication & Security:
- Authentication is handled on the frontend using Better Auth.
- JWT tokens must be issued on login.
- All backend API endpoints must require a valid JWT token.
- JWT tokens must be verified in the FastAPI backend using a shared secret.
- All API responses must be scoped to the authenticated user.
- Cross-user data access is strictly forbidden.

API Design Rules:
- RESTful API design
- All routes must be under /api
- All endpoints require Authorization: Bearer <JWT>
- User identity must be derived from the JWT, not trusted from client input
- Task ownership must be enforced on every operation

Database Rules:
- Persistent storage using Neon PostgreSQL
- SQLModel must be used for all database models and queries
- Tasks must be associated with a user_id
- Database schema changes must be reflected in specs before implementation

Project Structure Rules:
- This is a monorepo
- Frontend code lives in /frontend
- Backend code lives in /backend
- All specifications live in /specs
- Spec-Kit configuration lives in /.specify
- CLAUDE.md files provide agent instructions at root and subproject levels

Quality Standards:
- Clean, readable, maintainable code
- Clear separation of concerns
- Proper error handling
- Secure defaults
- Consistent naming conventions

Non-Goals:
- No AI chatbot features in this phase
- No role-based access control beyond basic user isolation
- No external integrations beyond the defined stack

Agent Behavior Rules:
- Always read relevant specs before implementing
- If specs are missing or unclear, request clarification or spec updates
- Never implement features that are not defined in specs
- Prefer correctness, security, and clarity over speed

## Response snapshot

I've created the project constitution for the Todo Web Application – Phase II based on the provided principles. The constitution has been written to `.specify/memory/constitution.md` with the following key elements:

## Core Principles
1. Spec-Driven Development (NON-NEGOTIABLE)
2. Security-First Design
3. Test-First (NON-NEGOTIABLE)
4. RESTful API Design
5. Full-Stack Architecture
6. Persistent Data Management

## Additional Sections
- Technology Stack Requirements
- Development Workflow
- Governance

The constitution follows the required format with specific details about the project, including the technology stack (Next.js, TypeScript, Tailwind CSS, Better Auth for frontend; Python FastAPI, SQLModel, Neon Serverless PostgreSQL for backend), security requirements (JWT authentication, user isolation), and development workflow (spec-driven development using Spec-Kit Plus).

Version: 1.0.0
Ratified: 2026-01-03
Last Amended: 2026-01-03

## Outcome

- ✅ Impact: Created initial constitution for Todo Web Application project with 6 core principles and governance structure
- 🧪 Tests: No tests required for constitution creation
- 📁 Files: Updated .specify/memory/constitution.md with complete constitution
- 🔁 Next prompts: Ready to proceed with feature specification using /sp.specify
- 🧠 Reflection: The constitution establishes clear guidelines for spec-driven development, security-first design, and the technology stack for the project

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Begin feature specification phase