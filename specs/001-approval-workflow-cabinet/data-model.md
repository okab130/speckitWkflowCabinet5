# Data Model: Approval Workflow Cabinet System

**Date**: 2026-01-27  
**Phase**: Phase 1 - Design & Contracts

This document defines the entity model, database schema, and relationships for the approval workflow cabinet system.

---

## Entity Relationship Overview

```
User ──┬─────> UserDetail (1:1)
       ├─────> Partner (N:1 for partner users)
       ├─────> RoleMember (N:M via role_members)
       └─────> PermissionAssignment (1:N for direct permissions)

Partner ──┬──> User (担当者: 1:N)
          ├──> PartnerRegistrationRequest (1:1)
          ├──> PartnerChangeRequest (1:N)
          └──> CabinetFolder (1:1 専用フォルダ)

RegistrationRequest ──┬──> PartnerRegistrationRequest
                      └──> EndUserRegistrationRequest

ChangeRequest ──┬──> PartnerChangeRequest
                └──> EndUserChangeRequest

CabinetFolder ──┬──> CabinetFolder (parent, self-referential)
                ├──> CabinetFile (1:N)
                └──> FolderPermission (1:N)

CabinetFile ──┬──> CabinetFileData (1:N versions)
              └──> WorkflowAttachment (N:M)

WorkflowRoute ──> WorkflowApplication (1:N)

WorkflowApplication ──┬──> WorkflowHistory (1:N)
                      ├──> User (申請者: N:1)
                      └──> CabinetFile (添付: N:M)

Role ──┬──> RoleMember (1:N)
       └──> PermissionAssignment (1:N for role permissions)
```

---

## Core Entities

### 1. User (利用者)

**Purpose**: Central authentication and authorization entity

**Attributes**:
- `id` (UUID, PK): Unique user identifier
- `email` (string, unique, indexed): Login credential and user identifier
- `password_hash` (string): bcrypt hashed password
- `user_type` (enum): 'admin' | 'internal' | 'partner' | 'enduser'
- `is_active` (boolean): Account enabled/disabled flag
- `partner_id` (UUID, FK, nullable): Reference to partner (for partner users only)
- `created_at` (timestamp): Registration timestamp
- `last_login` (timestamp, nullable): Last successful login

**Relationships**:
- One-to-one with `UserDetail`
- Many-to-one with `Partner` (if user_type = 'partner')
- Many-to-many with `Role` via `RoleMember`
- One-to-many with `WorkflowApplication` (as applicant)

**Validation Rules**:
- Email: Valid format, unique across system
- Password: Min 8 chars, must contain uppercase, lowercase, digit (enforced pre-hash)
- user_type: Must be one of enum values
- partner_id: Required if user_type = 'partner', null otherwise

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE INDEX (email)
- INDEX (user_type, is_active) -- For dashboard queries

---

### 2. UserDetail (利用者詳細情報)

**Purpose**: Extended profile information for external users (partner/enduser)

**Attributes**:
- `id` (UUID, PK): Unique detail record identifier
- `user_id` (UUID, FK, unique): Reference to User
- `full_name` (string): User's full name (Japanese)
- `full_name_kana` (string, nullable): Furigana reading
- `phone_number` (string, nullable): Contact number
- `birth_date` (date, nullable): Date of birth (for endusers)
- `address` (text, nullable): Physical address
- `pdf_encryption_password` (string, nullable): User-specific PDF encryption key
- `created_at` (timestamp): Record creation
- `updated_at` (timestamp): Last modification

**Relationships**:
- One-to-one with `User`

**Validation Rules**:
- user_id: Must reference existing User with user_type in ('partner', 'enduser')
- full_name: Required, 1-100 characters
- pdf_encryption_password: Min 8 chars if provided
- birth_date: Required for endusers, optional for partner users

**Notes**:
- Admin and internal users do NOT have UserDetail records
- Sensitive field: pdf_encryption_password should be encrypted at rest in production

---

### 3. Partner (取引先)

**Purpose**: Business partner organization entity

**Attributes**:
- `id` (UUID, PK): Unique partner identifier
- `code` (integer, unique, indexed): Partner code (20000-29999)
- `name` (string): Company name
- `address` (text): Company address
- `folder_name` (string): Cabinet folder name (equals code)
- `pdf_encryption_password` (string): Default encryption password for partner's PDFs
- `is_active` (boolean): Partner status
- `approved_at` (timestamp): Registration approval timestamp
- `approved_by` (UUID, FK): Admin user who approved
- `created_at` (timestamp): Registration request timestamp

**Relationships**:
- One-to-many with `User` (partner users/担当者)
- One-to-one with `PartnerRegistrationRequest`
- One-to-many with `PartnerChangeRequest`
- One-to-one with `CabinetFolder` (專用フォルダ)

**Validation Rules**:
- code: Must be in range 20000-29999, unique, auto-generated
- name: Required, 1-200 characters
- folder_name: Auto-generated as string of `code`
- pdf_encryption_password: Min 8 chars

**Constraints**:
- CHECK (code >= 20000 AND code <= 29999)
- UNIQUE (code)

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE INDEX (code)
- INDEX (is_active, created_at DESC) -- For listing active partners

---

### 4. PartnerRegistrationRequest (取引先新規登録申請)

**Purpose**: Partner registration approval workflow

**Attributes**:
- `id` (UUID, PK): Request identifier
- `company_name` (string): Requested company name
- `company_address` (text): Requested address
- `pdf_encryption_password` (string): Requested encryption password
- `contact1_name` (string): First contact person name
- `contact1_email` (string): First contact email
- `contact1_password_hash` (string): First contact password (hashed)
- `contact2_name` (string, nullable): Second contact (optional)
- `contact2_email` (string, nullable): Second contact email
- `contact2_password_hash` (string, nullable): Second contact password
- `contact3_name` (string, nullable): Third contact (optional)
- `contact3_email` (string, nullable): Third contact email
- `contact3_password_hash` (string, nullable): Third contact password
- `status` (enum): 'pending' | 'approved' | 'rejected'
- `rejection_reason` (text, nullable): Reason if rejected
- `requested_at` (timestamp): Application submission time
- `processed_at` (timestamp, nullable): Approval/rejection time
- `processed_by` (UUID, FK, nullable): Admin user who processed
- `partner_id` (UUID, FK, nullable): Created partner (if approved)

**Relationships**:
- One-to-one with `Partner` (if approved)
- Many-to-one with `User` (processed_by)

**Validation Rules**:
- contact1_*: Required (at least 1 contact)
- contact2_*/contact3_*: Optional but email must be unique if provided
- status transitions: pending → (approved|rejected), no reverse
- rejection_reason: Required if status = 'rejected'

**State Machine**:
```
[pending] ──approve──> [approved] → Create Partner, Users, Folder
          └─reject───> [rejected] → No re-application
```

---

### 5. PartnerChangeRequest (取引先情報変更申請)

**Purpose**: Partner information update approval workflow

**Attributes**:
- `id` (UUID, PK): Request identifier
- `partner_id` (UUID, FK): Partner being modified
- `change_type` (enum): 'info_update' | 'contact_add' | 'contact_update' | 'contact_delete'
- `change_data` (jsonb): Structured change details
- `status` (enum): 'pending' | 'approved' | 'rejected'
- `rejection_reason` (text, nullable): Reason if rejected
- `requested_by` (UUID, FK): Partner user who requested
- `requested_at` (timestamp): Request time
- `processed_at` (timestamp, nullable): Processing time
- `processed_by` (UUID, FK, nullable): Admin who processed

**Relationships**:
- Many-to-one with `Partner`
- Many-to-one with `User` (requested_by, processed_by)

**change_data JSONB Structure**:
```json
{
  "info_update": {
    "name": "new company name",
    "address": "new address",
    "pdf_encryption_password": "new password"
  },
  "contact_add": {
    "name": "...", "email": "...", "password_hash": "..."
  },
  "contact_update": {
    "user_id": "uuid", "name": "...", "email": "..."
  },
  "contact_delete": {
    "user_id": "uuid"
  }
}
```

**Validation Rules**:
- Cannot delete last contact (enforced in service layer)
- Email uniqueness checked against existing users
- Partner must exist and be active

---

### 6. EndUserRegistrationRequest (一般利用者新規登録申請)

**Purpose**: End user registration approval workflow

**Attributes**:
- `id` (UUID, PK): Request identifier
- `email` (string): Requested email
- `password_hash` (string): Hashed password
- `full_name` (string): User full name
- `birth_date` (date): Date of birth
- `address` (text, nullable): Address (optional)
- `pdf_encryption_password` (string): PDF encryption password
- `status` (enum): 'pending' | 'approved' | 'rejected'
- `rejection_reason` (text, nullable): Rejection reason
- `requested_at` (timestamp): Request time
- `processed_at` (timestamp, nullable): Processing time
- `processed_by` (UUID, FK, nullable): Admin who processed
- `user_id` (UUID, FK, nullable): Created user (if approved)

**Relationships**:
- One-to-one with `User` (if approved)
- Many-to-one with `User` (processed_by)

**State Machine**: Same as PartnerRegistrationRequest

---

### 7. EndUserChangeRequest (一般利用者情報変更申請)

**Purpose**: End user information update approval workflow

**Attributes**:
- `id` (UUID, PK): Request identifier
- `user_id` (UUID, FK): User being modified
- `change_data` (jsonb): Updated fields
- `status` (enum): 'pending' | 'approved' | 'rejected'
- `rejection_reason` (text, nullable): Rejection reason
- `requested_at` (timestamp): Request time
- `processed_at` (timestamp, nullable): Processing time
- `processed_by` (UUID, FK, nullable): Admin who processed

**change_data JSONB Structure**:
```json
{
  "full_name": "new name",
  "birth_date": "1990-01-01",
  "address": "new address",
  "password_hash": "new hashed password",
  "pdf_encryption_password": "new encryption password"
}
```

---

### 8. CabinetFolder (キャビネットフォルダ)

**Purpose**: Hierarchical folder structure for file organization

**Attributes**:
- `id` (UUID, PK): Folder identifier
- `name` (string): Folder display name
- `path` (string, unique, indexed): Full path (/partner/20001/documents)
- `parent_id` (UUID, FK, nullable): Parent folder reference
- `depth` (integer): Depth in hierarchy (0-5)
- `folder_type` (enum): 'public' | 'partner' | 'enduser' | 'custom'
- `partner_id` (UUID, FK, nullable): Associated partner (if folder_type='partner')
- `user_id` (UUID, FK, nullable): Associated user (if folder_type='enduser')
- `created_at` (timestamp): Creation time
- `created_by` (UUID, FK): User who created

**Relationships**:
- Self-referential: Many-to-one (parent_id)
- One-to-many with `CabinetFile`
- One-to-many with `FolderPermission`
- Many-to-one with `Partner` (for partner folders)
- Many-to-one with `User` (for enduser folders)

**Validation Rules**:
- depth: Must be 0-5 (CHECK constraint)
- path: Unique, auto-generated from parent path + name
- Root folders (depth=0): 'public', 'partner', 'enduser', 'folder'
- partner_id: Required if folder_type='partner'
- user_id: Required if folder_type='enduser'

**Constraints**:
- CHECK (depth >= 0 AND depth <= 5)
- UNIQUE (path)

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE INDEX (path)
- INDEX (parent_id, name) -- For listing subfolders
- INDEX (folder_type, partner_id) -- For partner folder lookup

---

### 9. CabinetFile (キャビネットファイル)

**Purpose**: File metadata (excluding binary data)

**Attributes**:
- `id` (UUID, PK): File identifier
- `folder_id` (UUID, FK): Parent folder
- `filename` (string): File name without extension
- `extension` (string): File extension (e.g., 'pdf', 'xlsx')
- `current_version` (integer): Latest version number (1-999)
- `size_bytes` (bigint): File size in bytes
- `mime_type` (string): Content type
- `encryption_enabled` (boolean): Whether PDF encryption is enabled
- `public_start_date` (date, nullable): Public folder start date
- `public_end_date` (date, nullable): Public folder end date
- `uploaded_by` (UUID, FK): User who uploaded
- `created_at` (timestamp): First upload time
- `updated_at` (timestamp): Last version upload time

**Relationships**:
- Many-to-one with `CabinetFolder`
- One-to-many with `CabinetFileData` (versions)
- Many-to-one with `User` (uploaded_by)
- Many-to-many with `WorkflowApplication` (attachments)

**Validation Rules**:
- filename + extension: Unique within folder
- current_version: Must be 1-999
- size_bytes: Max 50MB (52,428,800 bytes)
- Extension validation: Check against allowed types
- public_end_date: Must be >= public_start_date if both provided

**Constraints**:
- CHECK (current_version >= 1 AND current_version <= 999)
- CHECK (size_bytes <= 52428800)
- UNIQUE (folder_id, filename, extension)

**Indexes**:
- PRIMARY KEY (id)
- INDEX (folder_id, filename, extension) -- For version lookup
- INDEX (public_start_date, public_end_date) -- For public file filtering

---

### 10. CabinetFileData (キャビネットファイルデータ)

**Purpose**: Binary file storage with version control

**Attributes**:
- `id` (UUID, PK): Data record identifier
- `file_id` (UUID, FK): Reference to CabinetFile
- `version` (integer): Version number
- `binary_data` (bytea): File binary content
- `uploaded_at` (timestamp): Version upload time
- `uploaded_by` (UUID, FK): User who uploaded this version

**Relationships**:
- Many-to-one with `CabinetFile`
- Many-to-one with `User` (uploaded_by)

**Validation Rules**:
- (file_id, version): Must be unique
- binary_data: Not null, size checked at application layer

**Constraints**:
- UNIQUE (file_id, version)

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE INDEX (file_id, version) -- For version retrieval

**Notes**:
- This table is queried separately from CabinetFile to avoid loading large binary data in list queries
- In production, consider Large Object (lo_*) API or external storage (S3)

---

### 11. WorkflowRoute (ワークフロールート)

**Purpose**: Workflow template definition

**Attributes**:
- `id` (UUID, PK): Route identifier
- `name` (string): Route name (e.g., '作業申請ルート', '工事申請ルート')
- `application_type` (enum): 'work' | 'construction'
- `node_config` (jsonb): Node definitions with role assignments
- `is_active` (boolean): Route enabled/disabled
- `created_at` (timestamp): Route creation
- `created_by` (UUID, FK): Admin who created

**node_config JSONB Structure**:
```json
{
  "nodes": [
    {"step": 1, "name": "申請", "type": "submit", "role_id": null},
    {"step": 2, "name": "受付", "type": "reception", "role_id": "uuid", "actions": ["approve", "reject"]},
    {"step": 3, "name": "承認", "type": "approval", "role_id": "uuid", "actions": ["approve", "reject"]},
    {"step": 4, "name": "作業開始", "type": "work_start", "role_id": "uuid", "actions": ["done", "cancel"]},
    {"step": 5, "name": "作業終了", "type": "work_end", "role_id": "uuid", "actions": ["done"]}
  ]
}
```

**Validation Rules**:
- Node steps must be sequential (1, 2, 3, ...)
- role_id null = skip node
- At least 2 nodes (submit + one approval)

---

### 12. WorkflowApplication (ワークフロー申請)

**Purpose**: Work/construction application instance

**Attributes**:
- `id` (UUID, PK): Application identifier
- `route_id` (UUID, FK): Workflow route used
- `application_type` (enum): 'work' | 'construction'
- `applicant_id` (UUID, FK): User who submitted
- `partner_id` (UUID, FK, nullable): Partner (if applicant is partner user)
- `application_data` (jsonb): Form field values
- `current_node` (integer): Current step in workflow
- `status` (enum): 'submitted' | 'reception_done' | 'approved' | 'work_started' | 'completed' | 'rejected' | 'cancelled'
- `version` (integer): Optimistic locking version for concurrent approval handling
- `submitted_at` (timestamp): Application submission time
- `updated_at` (timestamp): Last status change time

**application_data JSONB Structure (Work Application)**:
```json
{
  "application_date": "2026-01-27",
  "applicant_company": "ABC Corp",
  "applicant_name": "Taro Yamada",
  "phone_number": "03-1234-5678",
  "work_type": "工事",
  "project_number": "PRJ-001",
  "work_name": "Network upgrade",
  "work_target": "Server room",
  "work_schedule_start": "2026-02-01T09:00:00",
  "work_schedule_end": "2026-02-01T17:00:00",
  "work_location": "Tokyo HQ 3F",
  "workers": "Taro Yamada, Hanako Sato",
  "work_supervisor": "Jiro Suzuki",
  "work_content": "Detailed description...",
  "department": "IT",
  "contact_person": "Saburo Tanaka",
  "contact_phone": "03-5678-1234"
}
```

**Relationships**:
- Many-to-one with `WorkflowRoute`
- Many-to-one with `User` (applicant)
- Many-to-one with `Partner`
- One-to-many with `WorkflowHistory`
- Many-to-many with `CabinetFile` (attachments)

**Validation Rules**:
- application_data: Schema validated against application_type
- current_node: Must be valid step in route's node_config
- status transitions: Enforced by state machine
- version: Incremented on each status update (optimistic locking)

**Indexes**:
- PRIMARY KEY (id)
- INDEX (status, submitted_at DESC) -- For dashboard queries
- INDEX (applicant_id, submitted_at DESC) -- For user's application list
- INDEX (partner_id, status) -- For partner dashboard

---

### 13. WorkflowHistory (ワークフロー履歴)

**Purpose**: Audit trail of workflow actions

**Attributes**:
- `id` (UUID, PK): History record identifier
- `application_id` (UUID, FK): Application reference
- `node_name` (string): Node where action occurred
- `action` (enum): 'approve' | 'reject' | 'done' | 'cancel'
- `actor_id` (UUID, FK): User who performed action
- `comment` (text, nullable): Optional comment/reason
- `performed_at` (timestamp): Action timestamp

**Relationships**:
- Many-to-one with `WorkflowApplication`
- Many-to-one with `User` (actor)

**Indexes**:
- PRIMARY KEY (id)
- INDEX (application_id, performed_at DESC) -- For history retrieval

---

### 14. Role (ロール)

**Purpose**: Role-based access control groups

**Attributes**:
- `id` (UUID, PK): Role identifier
- `name` (string, unique): Role name (e.g., '受付担当', '承認者', 'キャビネット運用者')
- `description` (text, nullable): Role purpose description
- `is_system` (boolean): System-defined role (cannot delete)
- `created_at` (timestamp): Role creation time
- `created_by` (UUID, FK): Admin who created

**Relationships**:
- Many-to-many with `User` via `RoleMember`
- One-to-many with `PermissionAssignment`

**Validation Rules**:
- name: Unique, 1-100 characters
- System roles cannot be deleted

**System Roles** (is_system=true):
- 'admin' (管理者)
- 'partner_approver' (取引先承認ロール)
- 'enduser_approver' (一般利用者承認ロール)
- 'cabinet_operator' (キャビネット運用者)
- 'reception' (受付ロール)
- 'approver' (承認ロール)
- 'work_starter' (作業開始ロール)
- 'work_ender' (作業終了ロール)

---

### 15. RoleMember (ロールメンバー)

**Purpose**: User-to-role membership junction table

**Attributes**:
- `id` (UUID, PK): Membership identifier
- `role_id` (UUID, FK): Role reference
- `user_email` (string, FK): User email reference
- `assigned_at` (timestamp): Membership assignment time
- `assigned_by` (UUID, FK): Admin who assigned

**Relationships**:
- Many-to-one with `Role`
- Many-to-one with `User` (via user_email)

**Validation Rules**:
- (role_id, user_email): Must be unique

**Constraints**:
- UNIQUE (role_id, user_email)

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE INDEX (role_id, user_email)
- INDEX (user_email) -- For user permission resolution

---

### 16. PermissionAssignment (権限割り当て)

**Purpose**: Unified permission assignment for screens and folders

**Attributes**:
- `id` (UUID, PK): Assignment identifier
- `permission_type` (enum): 'screen' | 'folder'
- `permission_name` (string): Permission identifier
  - Screen: 'dashboard_read', 'workflow_approve', etc.
  - Folder: '/partner/20001_read', '/public_write', etc.
- `subject_type` (enum): 'user' | 'role' | 'partner' | 'user_type'
- `subject_id` (string): Subject identifier
  - user: email address
  - role: role UUID
  - partner: partner code
  - user_type: 'admin' | 'internal' | 'partner' | 'enduser'
- `granted_at` (timestamp): Permission grant time
- `granted_by` (UUID, FK): Admin who granted

**Validation Rules**:
- permission_name: Must follow naming convention
- subject_id: Must reference existing entity based on subject_type
- (permission_type, permission_name, subject_type, subject_id): Unique

**Constraints**:
- UNIQUE (permission_type, permission_name, subject_type, subject_id)

**Indexes**:
- PRIMARY KEY (id)
- INDEX (subject_type, subject_id) -- For permission resolution
- INDEX (permission_type, permission_name) -- For permission lookup

**Permission Name Conventions**:
- Screen: `{screen_id}_{read|write}`
- Folder: `{folder_path}_{read|write}`

**Permission Hierarchy**:
- `_write` automatically grants `_read`
- Folder permissions inherit from parent unless overridden

---

## Derived/Computed Fields

### User Dashboard Filters
- **Partner users**: Show applications where `partner_id = user.partner_id`
- **Internal users**: Show applications where `status` matches assigned role's workflow node
- **Admin**: Show all applications

### File Visibility
- **Public files**: `public_start_date <= CURRENT_DATE <= public_end_date` (or nulls = always visible)
- **Partner files**: User has folder permission for `/partner/{code}`
- **Enduser files**: User has folder permission for `/enduser/{email}`

### Workflow Actions
- **Available actions**: Derived from `node_config[current_node].actions` and user's role membership

---

## Database Indexes Summary

**High-priority indexes** (query performance critical):
1. `users(email)` - Login lookup
2. `users(user_type, is_active)` - Dashboard queries
3. `partners(code)` - Partner folder lookup
4. `cabinet_folders(path)` - File path resolution
5. `cabinet_files(folder_id, filename, extension)` - Version management
6. `workflow_applications(status, submitted_at DESC)` - Dashboard listing
7. `workflow_applications(applicant_id, submitted_at DESC)` - User's applications
8. `permission_assignments(subject_type, subject_id)` - Permission resolution

**Medium-priority indexes**:
- `cabinet_files(public_start_date, public_end_date)` - Public file filtering
- `workflow_history(application_id, performed_at DESC)` - Audit trail
- `role_members(user_email)` - Role resolution

---

## Data Seeding Requirements

### Initial Admin User
```sql
INSERT INTO users (id, email, password_hash, user_type, is_active)
VALUES (
  gen_random_uuid(),
  'admin@example.com',
  -- bcrypt hash of 'Admin123'
  '$2b$10$exampleHashHere',
  'admin',
  true
);
```

### Root Folders
```sql
INSERT INTO cabinet_folders (id, name, path, parent_id, depth, folder_type, created_by)
VALUES
  (gen_random_uuid(), 'public', '/public', NULL, 0, 'public', admin_user_id),
  (gen_random_uuid(), 'partner', '/partner', NULL, 0, 'partner', admin_user_id),
  (gen_random_uuid(), 'enduser', '/enduser', NULL, 0, 'enduser', admin_user_id),
  (gen_random_uuid(), 'folder', '/folder', NULL, 0, 'custom', admin_user_id);
```

### System Roles
```sql
INSERT INTO roles (id, name, description, is_system)
VALUES
  (gen_random_uuid(), 'partner_approver', '取引先登録承認', true),
  (gen_random_uuid(), 'enduser_approver', '一般利用者登録承認', true),
  (gen_random_uuid(), 'cabinet_operator', 'キャビネット運用', true),
  (gen_random_uuid(), 'reception', 'ワークフロー受付', true),
  (gen_random_uuid(), 'approver', 'ワークフロー承認', true),
  (gen_random_uuid(), 'work_starter', '作業開始担当', true),
  (gen_random_uuid(), 'work_ender', '作業終了担当', true);
```

### Default Workflow Routes
```sql
-- Work application route
INSERT INTO workflow_routes (id, name, application_type, node_config, is_active)
VALUES (
  gen_random_uuid(),
  '作業申請ルート',
  'work',
  '{...node_config_json...}',
  true
);

-- Construction application route
INSERT INTO workflow_routes (id, name, application_type, node_config, is_active)
VALUES (
  gen_random_uuid(),
  '工事申請ルート',
  'construction',
  '{...node_config_json...}',
  true
);
```

---

## Migration Strategy

### Phase 1: Core entities
1. users, user_details
2. partners, partner_registration_requests, partner_change_requests
3. enduser_registration_requests, enduser_change_requests

### Phase 2: Cabinet
4. cabinet_folders
5. cabinet_files, cabinet_file_data

### Phase 3: Workflow
6. workflow_routes
7. workflow_applications, workflow_history

### Phase 4: Authorization
8. roles, role_members
9. permission_assignments

### Phase 5: Seed data
10. Admin user, root folders, system roles, default routes

---

## TypeORM Entity Generation

TypeORM entities will be generated in `backend/src/models/` with decorators:
- `@Entity()`, `@PrimaryGeneratedColumn('uuid')`, `@Column()`
- `@ManyToOne()`, `@OneToMany()`, `@ManyToMany()`
- `@Index()`, `@Unique()`, `@Check()`
- `@CreateDateColumn()`, `@UpdateDateColumn()`

Enums defined in `backend/src/types/enums.ts`:
```typescript
export enum UserType {
  ADMIN = 'admin',
  INTERNAL = 'internal',
  PARTNER = 'partner',
  ENDUSER = 'enduser'
}

export enum RequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum ApplicationStatus {
  SUBMITTED = 'submitted',
  RECEPTION_DONE = 'reception_done',
  APPROVED = 'approved',
  WORK_STARTED = 'work_started',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}

// ... other enums
```

---

**End of Data Model Document**
