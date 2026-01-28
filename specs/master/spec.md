# Feature Specification: Workflow Cabinet System (共通基盤)

## Overview
B2B・B2C運用形態の共通基盤システム。外部利用者（取引先・一般利用者）を含めた利用者管理、文書キャビネット管理、承認ワークフロー運用の3機能を提供。本システムはパイロット開発。

## Clarifications

### Session 2025-01-27
- Q: Authentication token storage mechanism? → A: JWT with httpOnly cookies
- Q: 承認待ちの申請に対して複数の承認者が同時にアクセスした場合の処理方法は？ → A: First action wins with immediate notification（最初のアクションを優先し、他の承認者には即座に通知）
- Q: File storage implementation strategy? → A: PostgreSQL BYTEA binary storage

## Functional Requirements

### User Management (利用者管理)
- **Admin account**: Single admin account with full privileges
- **Authentication**: Email + password (8+ chars, uppercase/lowercase/numbers required)
- **User types** (stored as enum in user table):
  - 管理者 (Administrator)
  - 社内利用者 (Internal User)
  - 取引先利用者 (Partner User)
  - 一般利用者 (End User)
- **Partner management**: Auto-assigned partner codes (20000-29999 range), folder creation
- **End user management**: Detailed profile management (address, contacts, etc.)
- **Authentication mechanism**: JWT tokens stored in httpOnly cookies for security (prevents XSS attacks while maintaining session state)

### Permission System
- **Screen permissions**: per-screen ID, read/update rights (update implies read)
- **Folder permissions**: per-folder, read/update rights (update implies read)
- **Role management**: Users can belong to multiple roles; role names have no specific restrictions
- **Permission assignment** (priority high→low):
  - User level
  - Role level
  - Partner level (取引先コード)
  - User type level
- **Folder permission inheritance**: Child folders inherit parent permissions unless explicitly overridden

### Cabinet Management (キャビネット管理)
- **Direction**: One-way only (internal→partner, internal→end user); external users cannot upload
- **Single cabinet** with logical structure:
  - `public/` - Public documents (readable by partners & end users)
  - `partner/[partner_code]/` - Partner-specific folders
  - `enduser/[email]/` - End user-specific folders
  - `folder/` - Free-form folder structure
- **File storage**: Binary data stored in PostgreSQL BYTEA columns; metadata (filename, version, folder path) stored separately
- **File versioning**: Same filename (full name including extension) managed by version number (max 999)
- **Folder hierarchy**: Maximum 5 levels deep
- **PDF encryption**: Download password protection for PDF files (non-PDF files display warning)
- **Public period**: Optional; files hidden after expiration (unlimited if omitted)
- **File registration**: Via UI (by Cabinet Operator role) or API (via dedicated API user token)

### Workflow Management (ワークフロー管理)
- **Route nodes**: 申請→受付→承認→作業開始→作業終了
- **Node processors**: Assigned via roles; multiple approvers require only one approval to proceed
- **Concurrent approval handling**: First action wins; other approvers receive immediate notification (toast or modal) when action already taken
- **Actions**:
  - 受付/承認: approve/reject (reject returns to applicant)
  - 作業開始/終了: complete/cancel
- **Rejection handling**: No re-submission; must submit new application
- **Skipped nodes**: Unassigned nodes are bypassed automatically
- **Application types**:
  - 作業申請 (Work Request)
  - 工事申請 (Construction Request)
- **Dashboard**: Shows pending & completed items with search/filter capability

### Partner Registration Flow
- Self-registration via public form (partner name, address, PDF password, 1-3 contacts)
- Partner code auto-assigned on approval (20000-29999 range)
- Approval creates: partner code, folder, permissions, user accounts
- Email notification (pilot: console output)
- Rejection with reason; no re-submission (must submit new)

### End User Registration Flow
- Self-registration via public form (email, name, birthdate, address optional, password, PDF password)
- Approval creates: folder (`enduser/[email]`), permissions
- Email notification (pilot: console output)
- Rejection with reason; no re-submission (must submit new)

## Non-Functional Requirements

### Technology Stack
- **Frontend**: React 18+
- **Backend**: Node.js (Express 4+)
- **Database**: PostgreSQL (docker container `db`, schema: `wkflowcab5`)
- **Language**: Japanese (English acceptable for conventional terms)

### Security
- **Authentication**: JWT tokens stored in httpOnly cookies (prevents XSS attacks)
- **Password policy**: 8+ characters, uppercase/lowercase/numbers
- **PDF encryption**: Password-protected downloads via partner/end user passwords

### Pilot Simplifications
- Email: Console output only
- HTTPS: Not required
- Session timeout: Not required
- Login lockout: Not required
- Concurrent access: Not considered
- Backup: Not required
- Audit logging: Not required
- Multi-language: Not required
- Mobile/tablet: Not required
- Error notifications: Console output
- Upload retry: Not required (error display only)

## Data Model

### Core Entities
- **User**: email, password, user_type (enum), authentication data
- **Partner**: partner_code (20000-29999), name, address, pdf_password, folder_name
- **End User**: email (identity), name, birthdate, address (optional), pdf_password
- **Cabinet**: Logical structure with folders and versioned files stored as BYTEA in PostgreSQL; file metadata (path, version, size, upload timestamp) stored separately
- **Workflow Status**: Application tracking (fields TBD during design)
- **Roles**: Role assignments with many-to-many user relationships
- **Permissions**: Screen and folder permissions at user/role/partner/type levels

## Edge Cases & Error Handling
- **Last contact deletion**: Prevented for partners (minimum 1 contact required)
- **Folder auto-creation**: Confirmation dialog before creating missing folders (UI only)
- **Non-PDF encryption**: Warning message when encryption requested for non-PDF files
- **Partner code exhaustion**: System must handle 20000-29999 range (10,000 partners max)
- **Version limit**: Maximum 999 versions per file (no deletion of old versions)
- **Rejected applications**: Retained as audit trail with "Rejected" status

## Database Configuration
- **Server**: localhost:5432
- **Database**: postgres
- **User**: postgres
- **Password**: pass
- **Schema**: wkflowcab5
- **Container**: Docker container named `db`

## Out of Scope
- Business application layer (only common platform is in scope)
- External service integrations
- Advanced monitoring/alerting
- Production-grade email service
- HTTPS/SSL certificates
- Advanced audit logging
- Mobile-specific UI
