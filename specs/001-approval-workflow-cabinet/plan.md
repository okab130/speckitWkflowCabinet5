# Implementation Plan: Approval Workflow Cabinet System

**Branch**: `001-approval-workflow-cabinet` | **Date**: 2026-01-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-approval-workflow-cabinet/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

B2B/B2C approval workflow cabinet system with user registration, document management, and workflow approval features. The system enables external users (business partners and general users) to register, receive approval from internal administrators, upload/download documents to/from designated cabinets, and submit work/construction applications through a multi-stage approval workflow. The system uses React 18+ for frontend, Express 4+ for backend, and PostgreSQL for data storage with JWT-based authentication.

## Technical Context

**Language/Version**: TypeScript 5.3.3 / Node.js 18+  
**Primary Dependencies**: 
  - Frontend: React 18.2.0, Ant Design 5.12.0, Zustand 4.4.7, React Hook Form 7.49.2
  - Backend: Express 4.18.2, TypeORM 0.3.17, pg 8.11.3, JWT 9.0.2, bcrypt 5.1.1
  - File Processing: Multer 1.4.5, pdf-lib 1.17.1, crypto-js 4.2.0
**Storage**: PostgreSQL (docker container "db", localhost:5432, schema: wkflowcab5)  
**Testing**: Jest 29+ (unit/integration), Supertest 6+ (API), React Testing Library 14+ (components)  
**Target Platform**: Web application (desktop browsers, no mobile support for pilot)
**Project Type**: Web application (separate frontend/backend structure)  
**Performance Goals**: 
  - Dashboard search/filter response: <3 seconds
  - File list display (50 items): <2 seconds
  - Concurrent approval notification: <1 second
  - Support 100 partners, 500 end users, 10k files, 200 applications/month
**Constraints**: 
  - File upload: max 50MB per file, sequential uploads only
  - Folder depth: max 5 levels
  - File versions: max 999 per file
  - Partner codes: 20000-29999 range
  - Japanese UI only (no i18n)
  - No HTTPS (pilot), no session timeout, no login lockout
  - Email notifications via console output (pilot)
**Scale/Scope**: 
  - 5 user types (admin, internal, partner, end user with roles)
  - ~20-30 screens (registration, cabinet, workflow, dashboard, admin)
  - 4 workflow types (partner registration, user registration, work application, construction application)
  - 3 main modules (user management, cabinet, workflow)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Constitution Status**: Constitution template is not yet populated with project-specific principles. Using general software engineering best practices for this check.

### General Best Practice Checks

✅ **Modularity**: System is divided into three clear modules (User Management, Cabinet, Workflow) with defined boundaries

✅ **Security**: JWT-based authentication, password hashing with bcrypt, httpOnly cookies, role-based access control

✅ **Data Integrity**: PostgreSQL transactions for partner code generation, file version management, workflow state transitions

✅ **Testability**: Modular architecture supports unit/integration/contract testing (testing framework TBD in Phase 0)

⚠️ **Complexity Warning**: Multi-tiered permission system (user > role > partner > user type) - justified by business requirement for fine-grained access control

⚠️ **Pilot Simplifications**: Email via console output, no HTTPS, no session timeout - acceptable for pilot, must address for production

### Pre-Phase 0 Decision

✅ **PROCEED TO PHASE 0 RESEARCH**: No blocking violations detected. Complexity is justified by explicit business requirements. Pilot simplifications are documented and acceptable for initial deployment.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/              # TypeORM entities (User, Partner, Cabinet, Workflow)
│   ├── services/            # Business logic layer
│   ├── controllers/         # Express route handlers
│   ├── middleware/          # Auth, validation, error handling
│   ├── config/              # Database, JWT, environment configs
│   ├── utils/               # PDF encryption, file handling, helpers
│   └── server.ts            # Express app entry point
├── tests/
│   ├── unit/                # Service/utility unit tests
│   ├── integration/         # API endpoint integration tests
│   └── contract/            # API contract tests
└── package.json

frontend/
├── src/
│   ├── components/          # Reusable UI components (forms, tables, modals)
│   ├── pages/               # Route-level page components
│   │   ├── auth/            # Login, registration flows
│   │   ├── dashboard/       # Role-based dashboards
│   │   ├── cabinet/         # File management UI
│   │   ├── workflow/        # Application forms, approval screens
│   │   └── admin/           # User/role/permission management
│   ├── services/            # API client, auth service
│   ├── stores/              # Zustand state management
│   ├── hooks/               # Custom React hooks
│   ├── types/               # TypeScript types/interfaces
│   └── App.tsx              # React app entry point
├── tests/
│   ├── components/          # Component unit tests
│   └── integration/         # E2E user flow tests
└── package.json

docker-compose.yml           # PostgreSQL database setup
.env.example                 # Environment variables template
```

**Structure Decision**: Web application structure selected due to clear frontend/backend separation specified in requirements. React frontend communicates with Express backend via RESTful APIs. PostgreSQL database runs in Docker container for consistent development environment.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 4-tier permission system (user > role > partner > user_type) | Business requires fine-grained access control with inheritance and overrides. Partners need isolated cabinets, roles need shared workflow access, individuals need exceptions | 2-tier system (user/role only) insufficient: Cannot model partner-specific folder isolation and cross-organizational workflow routing |
| Binary file storage in PostgreSQL BYTEA | Requirement FR-029 mandates database storage for version control and transactional integrity with metadata | File system storage rejected: Version management, concurrent access control, and atomic operations with metadata require database transactions |
| Pilot simplifications (no HTTPS, console email) | Explicit pilot scope to validate business logic before production hardening | Full production features rejected: Premature optimization before business validation; documented as tech debt for production |

---

## Phase 0: Outline & Research - ✅ COMPLETE

**Status**: All technical unknowns resolved and documented in [research.md](./research.md)

**Key Decisions**:
- Testing: Jest + Supertest + React Testing Library
- File storage: PostgreSQL BYTEA with metadata table pattern
- PDF encryption: pdf-lib + crypto-js (server-side, download-time)
- Concurrent approvals: Optimistic locking + Socket.io notifications
- Partner codes: PostgreSQL SEQUENCE with range constraints
- RBAC: Multi-tier permission resolution with in-memory caching
- Database: TypeORM with connection pooling
- State management: Zustand + React Hook Form
- API design: RESTful with domain-driven routes
- Error handling: Winston + Morgan + custom error classes

**Output**: [research.md](./research.md) - 14 technical areas researched with rationale

---

## Phase 1: Design & Contracts - ✅ COMPLETE

**Status**: Data model, API contracts, and quickstart guide generated

**Deliverables**:
1. ✅ **Data Model** ([data-model.md](./data-model.md))
   - 16 core entities with relationships
   - Database indexes and constraints
   - Migration strategy (5 phases)
   - Seed data requirements
   
2. ✅ **API Contracts** ([contracts/openapi.yaml](./contracts/openapi.yaml))
   - OpenAPI 3.0 specification
   - 25+ endpoints across 5 domains
   - Request/response schemas
   - Authentication and error responses
   
3. ✅ **Quickstart Guide** ([quickstart.md](./quickstart.md))
   - Development environment setup
   - Docker database configuration
   - Frontend/backend startup instructions
   - Key workflow walkthroughs
   - Troubleshooting guide

4. ✅ **Agent Context Updated**
   - GitHub Copilot instructions file created
   - Technology stack documented (TypeScript 5.3.3, Node.js 18+, PostgreSQL)
   - Project structure defined

### Post-Phase 1 Constitution Check

**Re-evaluation after design**:

✅ **Modularity**: Design confirms clean separation
- Backend: models → services → controllers → API
- Frontend: stores → services → pages → components
- Clear boundaries maintained in data model

✅ **Security**: Design strengthens security posture
- JWT payload includes cached permissions (performance + security)
- Password hashing explicit in data model (bcrypt)
- File validation pipeline defined
- Permission resolution algorithm documented

✅ **Data Integrity**: Transaction boundaries identified
- Partner approval: SEQUENCE + folder + users (single transaction)
- File versioning: Metadata + binary data (atomic update)
- Workflow state: Optimistic locking prevents race conditions

✅ **Testability**: Clear test boundaries established
- Service layer for business logic (unit tests)
- API endpoints for contract tests (Supertest)
- Components for UI tests (React Testing Library)
- OpenAPI spec enables contract validation

✅ **API Design**: RESTful conventions followed
- Resource-oriented URLs
- Standard HTTP methods and status codes
- Consistent response format
- Pagination support

⚠️ **Complexity Re-confirmed**: Still justified
- 16 entities manage interconnected workflows
- 4-tier permissions necessary for business requirements
- BYTEA storage required by FR-029
- All complexity has clear business rationale

**GATE RESULT**: ✅ **PASS** - Design artifacts complete and aligned with best practices

---

## Phase 2: Task Generation - ⏭️ NEXT

**Status**: Ready for `/speckit.tasks` command

**Prerequisites**: ✅ All Phase 0 and Phase 1 deliverables complete

**Next Steps**:
1. Run `/speckit.tasks` to generate [tasks.md](./tasks.md)
2. Tasks will be dependency-ordered based on:
   - Data model migration phases
   - API endpoint dependencies
   - Frontend component hierarchy
   - Integration testing sequence

**Expected Task Categories**:
- Backend setup (TypeORM, Express, Docker)
- Database migrations (5 phases per data model)
- API implementation (authentication → registration → cabinet → workflow → admin)
- Frontend setup (React, Ant Design, Zustand)
- UI implementation (auth → dashboard → cabinet → workflow)
- Testing (unit → integration → E2E)
- Documentation and deployment

---

## Implementation Plan Status Summary

| Phase | Status | Output | Notes |
|-------|--------|--------|-------|
| **Phase 0: Research** | ✅ Complete | [research.md](./research.md) | 14 technical areas resolved |
| **Phase 1: Design** | ✅ Complete | [data-model.md](./data-model.md)<br/>[contracts/openapi.yaml](./contracts/openapi.yaml)<br/>[quickstart.md](./quickstart.md) | All design artifacts generated |
| **Phase 2: Tasks** | ⏭️ Next | [tasks.md](./tasks.md) | Run `/speckit.tasks` |
| **Phase 3: Implementation** | ⏸️ Pending | Source code | After task generation |

**Recommendation**: Proceed with `/speckit.tasks` command to generate actionable implementation tasks.
