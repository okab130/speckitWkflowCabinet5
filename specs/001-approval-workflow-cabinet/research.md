# Research & Technical Decisions: Approval Workflow Cabinet System

**Date**: 2026-01-27  
**Phase**: Phase 0 - Outline & Research

## Research Areas

This document consolidates technical research findings and design decisions for the approval workflow cabinet system implementation.

---

## 1. Testing Strategy

### Decision: Jest + Supertest + React Testing Library

**Rationale**:
- **Jest**: Industry standard for Node.js/TypeScript testing, excellent TypeScript support, built-in mocking
- **Supertest**: Purpose-built for Express API testing, clean syntax for HTTP assertions
- **React Testing Library**: Aligns with React best practices (testing user behavior vs implementation details)
- **TypeORM Integration**: Jest supports TypeORM entity testing with in-memory databases

**Alternatives considered**:
- **Vitest**: Faster than Jest, but Jest has better ecosystem maturity and TypeORM integration examples
- **Cypress/Playwright**: Considered for E2E but deferred to post-pilot due to setup complexity vs value for internal tool

**Implementation approach**:
- Unit tests: Services, utilities, validators (Jest)
- Integration tests: API endpoints with test database (Jest + Supertest)
- Component tests: Forms, tables, modals (React Testing Library)
- Contract tests: API request/response schemas (Supertest + JSON schema validation)

**Test coverage targets**:
- Critical paths (auth, file upload, workflow state transitions): 90%+
- Business logic (services): 80%+
- UI components: 70%+

---

## 2. File Storage & Version Management

### Decision: PostgreSQL BYTEA with Metadata Table Pattern

**Rationale**:
- **FR-029 Compliance**: Explicit requirement for BYTEA storage
- **Version Control**: Atomic operations for version increment + file save within transaction
- **Concurrency**: Database locking prevents race conditions in version numbering
- **Metadata Separation**: Fast queries on file lists without loading binary data

**Alternatives considered**:
- **File System Storage**: Rejected per requirements; also lacks transactional guarantees for version atomicity
- **S3/Object Storage**: Deferred to production; pilot uses local database for simplicity

**Schema design**:
```sql
-- Metadata table (frequent queries)
cabinet_files (
  file_id, folder_id, filename, extension, 
  version, size, upload_date, uploader_id, 
  encryption_flag, public_start, public_end
)

-- Binary storage (accessed only on download)
cabinet_file_data (
  file_id, version, binary_data BYTEA
)
```

**Performance considerations**:
- Index on (folder_id, filename, extension) for version lookups
- Separate binary data table keeps metadata queries fast
- Large object (lo_*) functions considered but BYTEA simpler for <50MB limit

---

## 3. PDF Encryption Implementation

### Decision: pdf-lib + crypto-js for Client-Side Encryption

**Rationale**:
- **User-Specific Passwords**: Each user has unique encryption password (stored in UserDetail)
- **Download-Time Encryption**: PDF encrypted on-demand during download request
- **Security Model**: Password never transmitted; encryption happens server-side before response
- **pdf-lib**: Native PDF manipulation, supports AES encryption, MIT license

**Alternatives considered**:
- **Pre-Encryption at Upload**: Rejected - cannot handle multi-user access with different passwords
- **qpdf/pdftk CLI Tools**: Rejected - adds system dependencies, complicates Docker deployment

**Implementation flow**:
1. User requests PDF download (GET /api/cabinet/files/:id/download)
2. Backend checks user's PDF encryption password from UserDetail
3. If encryption enabled: Load PDF from BYTEA → Apply password with pdf-lib → Stream encrypted bytes
4. If no encryption: Stream original bytes directly
5. Warning for non-PDF files (FR-036): Check extension before encryption attempt

**Error handling**:
- Invalid/corrupt PDF: Return 422 with error message
- Missing encryption password: Return 400 with user guidance
- Non-PDF with encryption flag: Log warning, return unencrypted file

---

## 4. Concurrent Approval Handling

### Decision: Optimistic Locking + WebSocket Notifications

**Rationale**:
- **FR-046 Requirement**: First action wins, notify others within 1 second
- **Optimistic Locking**: Version field in workflow_applications table prevents double-approval
- **Real-Time Notifications**: Socket.io for instant UI updates to concurrent users

**Alternatives considered**:
- **Pessimistic Locking**: Rejected - requires holding database locks during user review (bad UX)
- **Polling**: Rejected - cannot meet <1s notification requirement
- **Server-Sent Events**: Considered but Socket.io provides better bidirectional support

**Implementation pattern**:
```typescript
// Approval attempt
UPDATE workflow_applications 
SET status='approved', version=version+1 
WHERE id=:id AND version=:expected_version

// If rowCount=0: Another user already acted
// If rowCount=1: Broadcast via Socket.io to room "workflow:${id}"
```

**Socket.io integration**:
- Users join room `workflow:${applicationId}` when viewing details
- On approval/rejection: Emit event to room with new status
- Frontend displays toast/modal immediately on receiving event
- Fallback: Page refresh on next interaction if WebSocket fails

---

## 5. Partner Code Generation Strategy

### Decision: PostgreSQL SEQUENCE + Transaction Isolation

**Rationale**:
- **Atomicity**: Sequence guarantees unique codes even under concurrent approvals
- **Range Enforcement**: CHECK constraint ensures 20000-29999 range
- **FR-012 Compliance**: Automatic max+1 generation without gaps

**Alternatives considered**:
- **SELECT MAX + 1**: Rejected - race condition risk despite transactions
- **Application-Level UUID**: Rejected - requirement explicitly demands numeric codes
- **Redis INCR**: Rejected - adds dependency, overkill for pilot scale

**Implementation**:
```sql
CREATE SEQUENCE partner_code_seq START 20000 MAXVALUE 29999;

-- On approval:
BEGIN;
  SELECT nextval('partner_code_seq'); -- e.g., 20001
  INSERT INTO partners (code, ...) VALUES (nextval_result, ...);
  -- Create folder, users, etc.
COMMIT;
```

**Edge case handling**:
- **Sequence exhaustion (>29999)**: Catch exception, return user-friendly error
- **Rollback scenario**: Sequence value consumed but not committed (acceptable gap)
- **Manual code assignment**: Direct INSERT with explicit code (admin override)

---

## 6. Role-Based Access Control (RBAC) Implementation

### Decision: Multi-Tier Permission Resolution with Caching

**Rationale**:
- **FR-063 Priority**: User > Role > Partner > UserType
- **Performance**: Cache permission checks in-memory (Zustand frontend, Node.js backend)
- **Flexibility**: Supports all 4 assignment types without additional tables

**Schema design**:
```sql
-- Unified permission assignment table
permission_assignments (
  id, permission_type, -- 'screen' or 'folder'
  permission_name,     -- e.g., 'dashboard_read', 'partner/20001_write'
  subject_type,        -- 'user' | 'role' | 'partner' | 'user_type'
  subject_id,          -- email | role_id | partner_code | enum value
  granted_at, granted_by
)

-- Role membership
role_members (role_id, user_email)
```

**Permission resolution algorithm**:
1. Check user-specific permissions first
2. Check all roles user belongs to
3. Check partner-specific (if partner user)
4. Check user_type default permissions
5. Cache result in session JWT payload (refresh on permission change)

**Performance optimizations**:
- Denormalize common checks in JWT: `["dashboard_read", "cabinet_write", ...]`
- Backend middleware: `req.hasPermission('screen', 'workflow_approve')`
- Frontend guard: `usePermission('folder', 'partner/20001_read')`
- Cache invalidation: On role change, logout + re-login required (acceptable for pilot)

---

## 7. Database Connection Management

### Decision: TypeORM Connection Pool + Graceful Shutdown

**Rationale**:
- **TypeORM Integration**: Declarative entity definitions, automatic migrations
- **Connection Pooling**: Default 10 connections sufficient for pilot scale
- **Transaction Support**: Required for partner approval, file version, workflow state

**Configuration**:
```typescript
{
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'pass',
  database: 'postgres',
  schema: 'wkflowcab5',
  synchronize: false, // Use migrations in production
  logging: ['error', 'warn'],
  maxQueryExecutionTime: 3000, // Log slow queries
  poolSize: 10
}
```

**Migration strategy**:
- Phase 1: Auto-generate initial migration from entities
- Phase 2+: Manual migrations for schema changes
- Seed data: Admin user, default roles, folder structure

**Alternatives considered**:
- **Prisma**: Modern but less mature TypeScript decorators support
- **Raw pg**: Rejected - too much boilerplate for entity relationships

---

## 8. Frontend State Management

### Decision: Zustand for Global State + React Hook Form for Forms

**Rationale**:
- **Zustand**: Minimal boilerplate, no context providers, excellent TypeScript support
- **React Hook Form**: Performant form handling, integrates with Ant Design, Zod validation
- **Separation of Concerns**: Auth/user state in Zustand, form state in RHF

**State architecture**:
```typescript
// stores/authStore.ts
{ user, token, login(), logout(), checkPermission() }

// stores/cabinetStore.ts
{ currentFolder, files, loadFiles(), uploadFile() }

// stores/workflowStore.ts
{ applications, loadApplications(), approveApplication() }
```

**Form validation**:
- Zod schemas mirror backend validation
- Real-time validation on blur
- Server-side validation as final gate

**Alternatives considered**:
- **Redux Toolkit**: Rejected - overkill for pilot scope, more boilerplate
- **React Context**: Rejected - performance issues with frequent updates

---

## 9. API Design Conventions

### Decision: RESTful with Domain-Driven Route Structure

**API Routes**:
```
/api/auth/*               - Authentication
  POST /login
  POST /logout
  GET  /me

/api/users/*              - User management
  POST /register/partner
  POST /register/enduser
  GET  /pending-registrations
  POST /:id/approve
  POST /:id/reject

/api/cabinet/*            - File operations
  GET    /folders
  GET    /folders/:id/files
  POST   /files/upload
  GET    /files/:id/download
  DELETE /files/:id/versions/:version

/api/workflows/*          - Workflow operations
  POST /applications
  GET  /applications
  GET  /applications/:id
  POST /applications/:id/approve
  POST /applications/:id/reject
  POST /applications/:id/cancel

/api/admin/*              - Administration
  POST /roles
  POST /permissions
  GET  /users
```

**Response conventions**:
- Success: `{ data: T, message?: string }`
- Error: `{ error: string, details?: object }`
- Pagination: `{ data: T[], page, pageSize, total }`
- Timestamps: ISO 8601 format

**Alternatives considered**:
- **GraphQL**: Rejected - overkill for internal tool, REST sufficient
- **RPC-style**: Rejected - less standard, harder to cache

---

## 10. Error Handling & Logging Strategy

### Decision: Winston + Morgan + Custom Error Classes

**Rationale**:
- **Winston**: Structured logging, multiple transports, log levels
- **Morgan**: HTTP request logging middleware
- **Custom Errors**: Domain-specific error types for better handling

**Error class hierarchy**:
```typescript
AppError (base)
├── AuthenticationError (401)
├── AuthorizationError (403)
├── ValidationError (400)
├── NotFoundError (404)
└── ConflictError (409) - e.g., version mismatch
```

**Logging levels**:
- **Error**: Database failures, unhandled exceptions
- **Warn**: Validation failures, non-PDF encryption attempts
- **Info**: User actions (login, file upload, approval)
- **Debug**: SQL queries, performance timings

**Console output for pilot**:
- Email notifications logged at INFO level
- Format: `[EMAIL] To: user@example.com, Subject: Approval Completed, Body: ...`

**Alternatives considered**:
- **Pino**: Faster than Winston but Winston's ecosystem more mature
- **ELK Stack**: Deferred to production (log aggregation overkill for pilot)

---

## 11. Development Environment Setup

### Decision: Docker Compose + Environment Variables

**docker-compose.yml**:
```yaml
version: '3.8'
services:
  db:
    image: postgres:15
    container_name: db
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  pgdata:
```

**init.sql**:
```sql
CREATE SCHEMA IF NOT EXISTS wkflowcab5;
SET search_path TO wkflowcab5;
```

**.env.example**:
```
DATABASE_URL=postgresql://postgres:pass@localhost:5432/postgres
DATABASE_SCHEMA=wkflowcab5
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
```

**Alternatives considered**:
- **Kubernetes**: Overkill for pilot development
- **Separate DB instance**: Docker ensures consistency across dev machines

---

## 12. Security Best Practices (Pilot Scope)

### Decisions Summary

**Implemented**:
- ✅ Password hashing with bcrypt (cost factor 10)
- ✅ JWT in httpOnly cookies (CSRF mitigation)
- ✅ Helmet.js security headers
- ✅ express-validator for input sanitization
- ✅ Rate limiting (100 req/15min per IP)
- ✅ SQL injection prevention via TypeORM parameterization
- ✅ File upload validation (size, type, malicious content scan)

**Deferred to Production**:
- ⏭️ HTTPS/TLS (FR-073)
- ⏭️ Session timeout (FR-074)
- ⏭️ Login lockout (FR-075)
- ⏭️ CSRF tokens (using SameSite cookies instead)
- ⏭️ Content Security Policy (CSP)
- ⏭️ Audit logging to persistent storage

**Rationale**: Pilot focuses on business logic validation. Security hardening scheduled for production deployment based on pilot learnings.

---

## 13. Pagination & Performance Optimization

### Decision: Offset-Based Pagination + Lazy Loading

**Implementation**:
- **Backend**: LIMIT/OFFSET SQL queries
- **Frontend**: "Load More" button (infinite scroll alternative)
- **Page sizes**: 20 (default), 50, 100 per page (user selectable)

**Indexing strategy**:
```sql
-- Critical indexes
CREATE INDEX idx_applications_status ON workflow_applications(status, created_at DESC);
CREATE INDEX idx_files_folder_name ON cabinet_files(folder_id, filename, extension);
CREATE INDEX idx_files_public_period ON cabinet_files(public_start, public_end);
CREATE INDEX idx_permissions_subject ON permission_assignments(subject_type, subject_id);
```

**Query optimization**:
- Use JOIN instead of N+1 queries (TypeORM eager loading)
- COUNT(*) queries cached for 30 seconds
- File lists exclude binary data column

**Alternatives considered**:
- **Cursor-Based Pagination**: Better for real-time updates but more complex implementation
- **GraphQL DataLoader**: Deferred until N+1 query issues proven in testing

---

## 14. Folder Hierarchy Management

### Decision: Adjacency List with Path Materialization

**Schema**:
```sql
cabinet_folders (
  id, name, path, parent_id, depth, folder_type
)

-- Depth check constraint
CONSTRAINT depth_limit CHECK (depth <= 5)

-- Path example: /partner/20001/documents/2024/invoices
```

**Permission inheritance algorithm**:
1. Check exact folder path permission
2. Walk up parent chain until permission found
3. Child-specific permission overrides parent
4. Cache resolved permissions per user session

**Performance**:
- Path column enables fast subtree queries: `WHERE path LIKE '/partner/20001/%'`
- Depth column enforces FR-028 limit at database level

**Alternatives considered**:
- **Nested Sets**: Complex updates, overkill for 5-level depth
- **Closure Table**: Extra table overhead for simple hierarchy

---

## Research Summary

All technical unknowns from Phase 0 are now resolved:

| Area | Decision | Status |
|------|----------|--------|
| Testing framework | Jest + Supertest + React Testing Library | ✅ Researched |
| File storage | PostgreSQL BYTEA + metadata pattern | ✅ Researched |
| PDF encryption | pdf-lib + crypto-js | ✅ Researched |
| Concurrent approvals | Optimistic locking + Socket.io | ✅ Researched |
| Partner code generation | PostgreSQL SEQUENCE | ✅ Researched |
| RBAC implementation | Multi-tier with caching | ✅ Researched |
| Database ORM | TypeORM with connection pooling | ✅ Researched |
| State management | Zustand + React Hook Form | ✅ Researched |
| API design | RESTful domain-driven routes | ✅ Researched |
| Error handling | Winston + Morgan + custom errors | ✅ Researched |
| Dev environment | Docker Compose | ✅ Researched |
| Security scope | Pilot essentials, prod deferred | ✅ Researched |
| Pagination | Offset-based + lazy loading | ✅ Researched |
| Folder hierarchy | Adjacency list + path materialization | ✅ Researched |

**Proceed to Phase 1: Design & Contracts**
