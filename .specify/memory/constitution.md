<!--
Sync Impact Report:
- Version Change: Initial (1.0.0) → 1.0.0 (New constitution created)
- Modified Principles: N/A (initial creation)
- Added Sections: All sections (initial creation)
- Removed Sections: N/A
- Templates Requiring Updates:
  ✅ plan-template.md - Reviewed, compatible with constitution gates
  ✅ spec-template.md - Reviewed, aligns with user story prioritization
  ✅ tasks-template.md - Reviewed, aligns with user story organization
  ✅ agent-file-template.md - Reviewed, no updates required
  ✅ checklist-template.md - Reviewed, no updates required
- Follow-up TODOs: None (all placeholders filled)
-->

# Approval Workflow Cabinet System Constitution

## Core Principles

### I. Security First
Every feature MUST prioritize security over convenience. Authentication uses JWT with httpOnly cookies. Passwords MUST meet complexity requirements (8+ characters, uppercase, lowercase, numbers). All file uploads are validated for type and size. Database credentials and sensitive data MUST never be exposed in client code or logs. External user data MUST be isolated by organization/user boundaries with strict permission validation.

**Rationale**: B2B/B2C systems handle sensitive business documents and external user data. A single security breach compromises trust and regulatory compliance. httpOnly cookies prevent XSS attacks; strict validation prevents injection and malicious uploads.

### II. User Story-Driven Development
All features MUST be specified as prioritized, independently testable user stories (P1, P2, P3...). Each story MUST be implementable as a standalone MVP increment that delivers tangible value. Tasks MUST be organized by user story to enable parallel development and independent deployment. No work begins without an approved user story in spec.md.

**Rationale**: The pilot system requires rapid iteration and value demonstration. Independent stories allow incremental delivery, reduce risk, and enable quick pivots based on stakeholder feedback. Priority-based development ensures critical functionality (authentication, document access) is delivered first.

### III. Permission-Driven Architecture
All operations MUST verify permissions before execution. Permission precedence MUST follow: User > Role > Partner/Organization > User Type. Permissions are inherited from parent folders unless explicitly overridden. Every API endpoint and UI component MUST check permissions server-side; client-side checks are for UX only. Unauthenticated requests MUST be rejected immediately.

**Rationale**: Multi-tenant B2B/B2C systems require granular access control. Permission leakage risks exposing confidential documents to wrong organizations. Strict hierarchical precedence provides predictable behavior and administrative flexibility.

### IV. Audit Trail & Immutability
All user actions (login, file upload, approval decisions) MUST be logged with timestamp, user ID, and action details. Document versions MUST be preserved indefinitely (up to 999 versions). Workflow state transitions MUST be recorded with actor and reason. Logs MUST be append-only; deletion is prohibited except by database administrator for legal compliance. Rejected applications MUST be preserved as history; re-application requires new submission.

**Rationale**: Business approval workflows require traceable accountability. Immutable audit trails enable dispute resolution, compliance audits, and forensic analysis. Version history protects against accidental overwrites and enables rollback.

### V. API-First Design
Every user-facing feature MUST also expose a programmatic API. APIs MUST use token authentication (dedicated api@example.com user for pilot). API error responses MUST follow consistent JSON structure with status codes, error codes, and human-readable messages. API documentation MUST be maintained in contracts/ alongside implementation.

**Rationale**: Enterprise workflows require integration with external systems (ERP, CRM). API-first design ensures automation capabilities from day one, enabling partners to build custom integrations without waiting for custom development.

### VI. Idempotency & Error Recovery
File uploads, approval actions, and workflow transitions MUST be idempotent where possible. Concurrent operations MUST use optimistic locking or first-action-wins strategy with immediate user notification. Errors MUST display actionable messages; no generic "An error occurred" messages. Critical operations (approval, rejection) MUST require confirmation dialogs before execution.

**Rationale**: Multi-user approval systems face race conditions (two approvers accessing same application). First-action-wins prevents duplicate processing; immediate notification prevents wasted effort. Clear error messages reduce support burden in pilot phase.

### VII. Performance & Scalability
List views MUST use pagination (default: 20-50 items/page). Database queries MUST complete within 3 seconds for search operations. File downloads MUST stream directly from database without in-memory buffering for large files. Workflow dashboards MUST support filtering by status, date range, and organization without full table scans.

**Rationale**: Pilot assumes ~100 partner organizations and ~10,000 files. Without pagination and indexing, performance degrades rapidly. 3-second search limit ensures acceptable UX; longer delays cause user frustration and abandonment.

### VIII. Data Integrity & Validation
User inputs MUST be validated server-side before database insertion. File names with identical names/extensions are treated as version increments; different extensions create separate files. Partner codes MUST be auto-generated in 20000-29999 range with uniqueness enforcement. Folder creation MUST prompt confirmation before auto-creation. Workflow state transitions MUST validate current state before allowing next action.

**Rationale**: Client-side validation can be bypassed. Server-side validation is the last line of defense against corrupt data. Auto-numbering prevents collisions; range reservation enables future expansion to other organization types (30000-39999 for vendors, etc.).

## Technical Constraints

### Stack Requirements
- **Frontend**: React with TypeScript for type safety
- **Backend**: Node.js with Express for JavaScript ecosystem consistency
- **Database**: PostgreSQL 13+ with BYTEA for binary file storage
- **Authentication**: JWT with RS256 signing, httpOnly cookie delivery
- **File Storage**: Database-native (no S3/external storage in pilot)
- **Email**: Console output for pilot (SMTP integration in production)
- **Encryption**: PDF password protection using library (non-PDF files warning only)

**Rationale**: Unified JavaScript ecosystem reduces context switching. PostgreSQL provides ACID guarantees for approval workflows. Database storage simplifies deployment (no object storage dependencies). Console email enables testing without SMTP infrastructure.

### Architectural Constraints
- Folder hierarchy limited to 5 levels maximum
- File version limit: 999 versions per file
- Partner code range: 20000-29999 (10,000 capacity)
- Session expiration: 24 hours (configurable)
- Maximum file size: 100MB per upload (adjustable)
- Workflow roles must be assigned before workflow execution begins
- No client-side file processing (all operations server-side)

**Rationale**: Depth limits prevent UI complexity. Version limits are generous for pilot. Partner range provides growth headroom. Session timeout balances security and UX. File size limit prevents memory exhaustion.

## Development Workflow

### Feature Lifecycle
1. **Specification**: Write spec.md with prioritized user stories (P1, P2...)
2. **Planning**: Generate plan.md with technical context and constitution check
3. **Design**: Create data-model.md, contracts/, quickstart.md artifacts
4. **Task Generation**: Generate tasks.md organized by user story
5. **Implementation**: Execute tasks in priority order (P1 → P2 → P3)
6. **Testing**: Validate acceptance scenarios for each completed story
7. **Review**: Verify constitution compliance before merge

**Enforcement**: All pull requests MUST link to a user story in spec.md. Reviewers MUST verify permission checks, audit logging, and error handling are present. Incomplete features MAY be merged if they complete at least one independent user story.

### Quality Gates
- **Pre-Development**: Constitution check in plan.md MUST pass
- **Code Review**: All 8 core principles MUST be verified
- **Merge**: At least one complete user story MUST be deliverable
- **Deployment**: Integration tests for authentication and permissions MUST pass

### Testing Requirements
Tests are OPTIONAL unless explicitly requested in spec.md. When tests are required:
- Authentication tests: Login, logout, token validation, expired sessions
- Permission tests: Verify access denied for unauthorized operations
- Workflow tests: State transitions, concurrent access, rejection flows
- File tests: Upload, download, versioning, folder creation

**Rationale**: Pilot phase prioritizes speed over test coverage. Critical paths (auth, permissions) MUST be tested manually if no automated tests exist. Production requires comprehensive test coverage.

## Governance

### Amendment Process
1. Identify limitation or missing guidance in constitution
2. Draft amendment with principle name, description, rationale
3. Validate impact on existing templates and code
4. Update constitution.md with version bump (see Versioning Policy)
5. Propagate changes to plan-template.md, spec-template.md, tasks-template.md
6. Document changes in Sync Impact Report (HTML comment at top of file)

### Versioning Policy
- **MAJOR (X.0.0)**: Backward-incompatible change (principle removal, conflicting redefinition)
- **MINOR (0.X.0)**: New principle added, section added, materially expanded guidance
- **PATCH (0.0.X)**: Clarifications, wording improvements, typo fixes, non-semantic refinements

### Compliance Review
All pull requests MUST include constitution compliance statement:
- Which principles apply to this feature
- How each principle is satisfied (e.g., "Principle III: Permission check in line 45")
- Any intentional deviations with justification

**Escalation**: Constitution violations MAY be overridden by project lead with documented justification added to spec.md. Repeated violations trigger constitution amendment discussion.

### Migration & Legacy Code
Existing code that predates constitution adoption has 30 days to achieve compliance. New features MUST comply immediately. Non-compliant code MUST include TODO comments with constitution reference (e.g., "TODO(Constitution-III): Add permission check").

**Version**: 1.0.0 | **Ratified**: 2026-01-27 | **Last Amended**: 2026-01-27
