# Tasks: Approval Workflow Cabinet System

**Input**: Design documents from `/specs/001-approval-workflow-cabinet/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/openapi.yaml ✅, quickstart.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Tests**: Not explicitly requested in the feature specification, so test tasks are NOT included.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`, `frontend/tests/`
- **Root**: `docker-compose.yml`, `.env.example`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project directory structure per plan.md (backend/, frontend/, .env.example, docker-compose.yml)
- [ ] T002 [P] Initialize backend TypeScript project with package.json (Express 4.18.2, TypeORM 0.3.17, pg 8.11.3, JWT 9.0.2, bcrypt 5.1.1, Multer 1.4.5, Socket.io 4.6.1)
- [ ] T003 [P] Initialize frontend React project with package.json (React 18.2.0, Ant Design 5.12.0, Zustand 4.4.7, React Hook Form 7.49.2, Socket.io-client 4.6.1)
- [ ] T004 [P] Create docker-compose.yml for PostgreSQL 15 (container name: db, port: 5432, schema: wkflowcab5)
- [ ] T005 [P] Configure TypeScript in backend/tsconfig.json (target: ES2022, strict mode, TypeORM decorators)
- [ ] T006 [P] Configure TypeScript in frontend/tsconfig.json (JSX: react-jsx, strict mode)
- [ ] T007 [P] Create backend/.env.example with database connection and JWT configuration
- [ ] T008 [P] Setup backend ESLint and Prettier in backend/.eslintrc.json and backend/.prettierrc
- [ ] T009 [P] Setup frontend ESLint and Prettier in frontend/.eslintrc.json and frontend/.prettierrc

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T010 Create TypeORM data source configuration in backend/src/config/database.ts (PostgreSQL connection, schema: wkflowcab5)
- [ ] T011 [P] Create JWT utility in backend/src/utils/jwt.ts (sign, verify, token payload interface)
- [ ] T012 [P] Create password hashing utility in backend/src/utils/password.ts (bcrypt hash, compare)
- [ ] T013 [P] Create validation utility in backend/src/utils/validation.ts (email, password policy: 8+ chars, uppercase, lowercase, digit)
- [ ] T014 Create User entity in backend/src/models/User.ts (id, email, password_hash, user_type enum, is_active, partner_id, created_at, last_login)
- [ ] T015 [P] Create UserDetail entity in backend/src/models/UserDetail.ts (id, user_id, full_name, full_name_kana, phone_number, birth_date, address, pdf_encryption_password, created_at, updated_at)
- [ ] T016 Create authentication middleware in backend/src/middleware/auth.ts (JWT verification from httpOnly cookie, attach user to request)
- [ ] T017 [P] Create authorization middleware in backend/src/middleware/authorize.ts (check user_type, role, permissions)
- [ ] T018 [P] Create error handling middleware in backend/src/middleware/errorHandler.ts (catch async errors, format error responses)
- [ ] T019 [P] Create request validation middleware in backend/src/middleware/validator.ts (validate request body/params)
- [ ] T020 Create Express server setup in backend/src/server.ts (middleware chain, CORS for frontend, cookie-parser, JSON body parser)
- [ ] T020b Create Socket.io server setup in backend/src/config/socket.ts (integrate with Express server, authentication middleware, emit approval notifications)
- [ ] T022 Create AuthService in backend/src/services/AuthService.ts (login, logout, validate credentials)
- [ ] T023 Create AuthController in backend/src/controllers/AuthController.ts (POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me)
- [ ] T024 Create auth routes in backend/src/routes/authRoutes.ts (map AuthController to Express routes)
- [ ] T025 Create TypeORM migration script in backend/src/migrations/001_InitialSchema.ts (users, user_details tables)
- [ ] T026 Create database seed script in backend/src/seeds/001_AdminUser.ts (create admin@example.com with password: Admin123)
- [ ] T025b [US2] Create API user seed in backend/src/seeds/002_APIUser.ts (create api@example.com with password: APISecret123, user_type: internal_user, document JWT token generation for programmatic access)
- [ ] T028 Create API client service in frontend/src/services/api.ts (axios instance, interceptors, base URL: http://localhost:3001/api)
- [ ] T028b [P] Create Socket.io client service in frontend/src/services/socketService.ts (connect to backend WebSocket, handle approval notifications, fallback to 5-second polling on connection failure)
- [ ] T030 [P] Create auth API service in frontend/src/services/authService.ts (login, logout, getCurrentUser)
- [ ] T031 [P] Create TypeScript types in frontend/src/types/user.ts (User, UserDetail, UserType enum)
- [ ] T032 Create Zustand auth store in frontend/src/stores/authStore.ts (user state, login, logout, isAuthenticated)
- [ ] T033 [P] Create React Router setup in frontend/src/App.tsx (BrowserRouter, routes, protected routes)
- [ ] T034 [P] Create ProtectedRoute component in frontend/src/components/ProtectedRoute.tsx (redirect to login if not authenticated)
- [ ] T035 [P] Create Login page in frontend/src/pages/auth/LoginPage.tsx (email/password form, React Hook Form, Ant Design inputs)
- [ ] T036 Create main layout component in frontend/src/components/Layout.tsx (header with user info, navigation menu, logout button)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 利用者登録と認証 (Priority: P1) 🎯 MVP

**Goal**: External users (partners and end-users) can self-register, administrators approve registrations, and approved users can login to access their personalized cabinet.

**Independent Test**: A partner user or end-user submits registration from the registration form, an administrator approves it, and then the user can login and access their personal cabinet.

### Implementation for User Story 1

**Partner Registration Entities and Services**

- [ ] T037 [P] [US1] Create Partner entity in backend/src/models/Partner.ts (id, code, name, address, folder_name, pdf_encryption_password, is_active, approved_at, approved_by, created_at)
- [ ] T038 [P] [US1] Create PartnerRegistrationRequest entity in backend/src/models/PartnerRegistrationRequest.ts (id, company_name, company_address, pdf_encryption_password, contact1-3 fields, status enum, rejection_reason, requested_at, processed_at, processed_by, partner_id)
- [ ] T039 [P] [US1] Create EndUserRegistrationRequest entity in backend/src/models/EndUserRegistrationRequest.ts (id, email, password_hash, full_name, birth_date, address, pdf_encryption_password, status, rejection_reason, requested_at, processed_at, processed_by, user_id)
- [ ] T040 [US1] Create PartnerRegistrationService in backend/src/services/PartnerRegistrationService.ts (submit registration, validate contacts, check email uniqueness)
- [ ] T041 [US1] Create PartnerApprovalService in backend/src/services/PartnerApprovalService.ts (approve registration: generate partner code 20000-29999 with PostgreSQL SEQUENCE, create Partner, create User accounts for 1-3 contacts, create folder, log to console)
- [ ] T042 [US1] Create EndUserRegistrationService in backend/src/services/EndUserRegistrationService.ts (submit registration, validate email, password policy)
- [ ] T043 [US1] Create EndUserApprovalService in backend/src/services/EndUserApprovalService.ts (approve registration: create User, UserDetail, folder, log to console; reject: update status, log rejection)

**Partner Registration API Endpoints**

- [ ] T044 [US1] Create PartnerRegistrationController in backend/src/controllers/PartnerRegistrationController.ts (POST /api/users/register/partner, GET /api/users/pending-registrations?type=partner)
- [ ] T045 [US1] Create EndUserRegistrationController in backend/src/controllers/EndUserRegistrationController.ts (POST /api/users/register/enduser, GET /api/users/pending-registrations?type=enduser)
- [ ] T046 [US1] Create RegistrationApprovalController in backend/src/controllers/RegistrationApprovalController.ts (POST /api/users/registrations/:id/approve, POST /api/users/registrations/:id/reject)
- [ ] T047 [US1] Create user registration routes in backend/src/routes/userRoutes.ts (map controllers to Express routes, apply auth middleware to approval endpoints)
- [ ] T048 [US1] Add TypeORM migration in backend/src/migrations/002_RegistrationTables.ts (partners, partner_registration_requests, enduser_registration_requests)
- [ ] T049 [US1] Update database seed script in backend/src/seeds/002_ApprovalRoles.ts (create approval roles: partner_approval, enduser_approval)

**Partner Registration UI**

- [ ] T050 [P] [US1] Create TypeScript types in frontend/src/types/registration.ts (PartnerRegistrationRequest, EndUserRegistrationRequest, RegistrationStatus enum)
- [ ] T051 [P] [US1] Create registration API service in frontend/src/services/registrationService.ts (submitPartnerRegistration, submitEndUserRegistration, getPendingRegistrations, approveRegistration, rejectRegistration)
- [ ] T052 [US1] Create PartnerRegistrationPage in frontend/src/pages/auth/PartnerRegistrationPage.tsx (company info, 1-3 contact persons form, validation, submit)
- [ ] T053 [US1] Create EndUserRegistrationPage in frontend/src/pages/auth/EndUserRegistrationPage.tsx (email, name, birth_date, address, passwords form, validation, submit)
- [ ] T054 [US1] Create PendingRegistrationsPage in frontend/src/pages/admin/PendingRegistrationsPage.tsx (list pending registrations with tabs for partner/enduser, approval/reject buttons)
- [ ] T055 [US1] Create RegistrationDetailModal component in frontend/src/components/RegistrationDetailModal.tsx (display registration details, approve/reject actions)
- [ ] T056 [US1] Add registration routes to frontend/src/App.tsx (public routes for /register/partner and /register/enduser, protected admin route for /admin/registrations)
- [ ] T057 [US1] Add link to registration pages from login page in frontend/src/pages/auth/LoginPage.tsx ("新規登録" button with dropdown for partner/enduser)

**Dashboard Foundation**

- [ ] T058 [US1] Create role-based dashboard router in frontend/src/pages/dashboard/DashboardRouter.tsx (route to appropriate dashboard based on user_type)
- [ ] T059 [P] [US1] Create AdminDashboard in frontend/src/pages/dashboard/AdminDashboard.tsx (show pending registrations count, navigation to admin features)
- [ ] T060 [P] [US1] Create InternalDashboard in frontend/src/pages/dashboard/InternalDashboard.tsx (placeholder for workflow tasks)
- [ ] T061 [P] [US1] Create PartnerDashboard in frontend/src/pages/dashboard/PartnerDashboard.tsx (show partner cabinet access, placeholder for applications)
- [ ] T062 [P] [US1] Create EndUserDashboard in frontend/src/pages/dashboard/EndUserDashboard.tsx (show personal cabinet access)
- [ ] T063 [US1] Update Layout component in frontend/src/components/Layout.tsx (add navigation menu items based on user_type)
- [ ] T064 [US1] Add validation and error messages in frontend/src/utils/validators.ts (email format, password policy, required fields)
- [ ] T065 [US1] Add console email logging utility in backend/src/utils/emailLogger.ts (log email content to console for pilot)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently. Users can register, get approved, login, and see role-based dashboards.

---

## Phase 4: User Story 2 - キャビネット文書管理（社内→外部） (Priority: P2)

**Goal**: Internal users upload files to external user cabinets; external users can view/download files (read-only). File versioning, PDF encryption, and public folder management.

**Independent Test**: An internal user uploads a file to a specific partner or end-user folder, and that external user can login and download the file from their cabinet. PDF files can be encrypted with user-specific passwords.

### Implementation for User Story 2

**Cabinet Entities and Services**

- [ ] T066 [P] [US2] Create CabinetFolder entity in backend/src/models/CabinetFolder.ts (id, folder_name, folder_path, parent_folder_id, folder_type enum, created_at, created_by)
- [ ] T067 [P] [US2] Create CabinetFile entity in backend/src/models/CabinetFile.ts (id, folder_id, filename, extension, version, size, upload_date, uploader_id, encryption_flag, public_start, public_end)
- [ ] T068 [P] [US2] Create CabinetFileData entity in backend/src/models/CabinetFileData.ts (file_id, version, binary_data BYTEA)
- [ ] T069 [US2] Create FolderService in backend/src/services/FolderService.ts (create folder, get folder by path, check hierarchy depth max 5, auto-create missing folders)
- [ ] T070 [US2] Create FileUploadService in backend/src/services/FileUploadService.ts (upload file, validate size max 50MB, increment version if duplicate filename, save metadata + binary to database)
- [ ] T071 [US2] Create FileVersionService in backend/src/services/FileVersionService.ts (get file versions, check version limit max 999)
- [ ] T072 [US2] Create FileDownloadService in backend/src/services/FileDownloadService.ts (retrieve file by id and version, apply PDF encryption with pdf-lib + crypto-js, stream binary data)
- [ ] T073 [US2] Create PDFEncryptionService in backend/src/services/PDFEncryptionService.ts (encrypt PDF with user's pdf_encryption_password, warning for non-PDF files)
- [ ] T074 [US2] Update PartnerApprovalService in backend/src/services/PartnerApprovalService.ts (create partner folder "partner/[code]" on approval)
- [ ] T075 [US2] Update EndUserApprovalService in backend/src/services/EndUserApprovalService.ts (create enduser folder "enduser/[email]" on approval)

**Cabinet API Endpoints**

- [ ] T076 [US2] Create CabinetController in backend/src/controllers/CabinetController.ts (POST /api/cabinet/upload, GET /api/cabinet/folders/:id/files, GET /api/cabinet/files/:id/download, GET /api/cabinet/files/:id/versions)
- [ ] T077 [US2] Create cabinet routes in backend/src/routes/cabinetRoutes.ts (map CabinetController, apply auth middleware, upload requires internal user, download requires permission check)
- [ ] T078 [US2] Add Multer configuration in backend/src/middleware/upload.ts (file size limit 50MB, memory storage for BYTEA)
- [ ] T079 [US2] Add TypeORM migration in backend/src/migrations/003_CabinetTables.ts (cabinet_folders, cabinet_files, cabinet_file_data)
- [ ] T080 [US2] Update database seed script in backend/src/seeds/003_CabinetFolders.ts (create public folder, set cabinet_operator role)

**Cabinet UI**

- [ ] T081 [P] [US2] Create TypeScript types in frontend/src/types/cabinet.ts (CabinetFolder, CabinetFile, FolderType enum)
- [ ] T082 [P] [US2] Create cabinet API service in frontend/src/services/cabinetService.ts (uploadFile, getFolderFiles, downloadFile, getFileVersions)
- [ ] T083 [US2] Create FileUploadPage in frontend/src/pages/cabinet/FileUploadPage.tsx (upload form: file selection, folder type dropdown, partner/enduser selection, public period, encryption checkbox, validate and submit)
- [ ] T084 [US2] Create FileBrowserPage in frontend/src/pages/cabinet/FileBrowserPage.tsx (folder tree navigation, file list with pagination 50 items/page, download button, version history)
- [ ] T085 [US2] Create FileListTable component in frontend/src/components/FileListTable.tsx (Ant Design table with columns: filename, version, size, upload_date, uploader, actions)
- [ ] T086 [US2] Create FolderTreeView component in frontend/src/components/FolderTreeView.tsx (Ant Design tree for folder hierarchy, expand/collapse, max 5 levels)
- [ ] T087 [US2] Create FileVersionModal component in frontend/src/components/FileVersionModal.tsx (display file version history, download specific version)
- [ ] T088 [US2] Create UploadProgressBar component in frontend/src/components/UploadProgressBar.tsx (show upload progress, sequential uploads only)
- [ ] T089 [US2] Add cabinet routes to frontend/src/App.tsx (internal users: /cabinet/upload, all users: /cabinet/browse)
- [ ] T090 [US2] Update PartnerDashboard in frontend/src/pages/dashboard/PartnerDashboard.tsx (add link to partner cabinet /cabinet/browse?folder=partner/[code])
- [ ] T091 [US2] Update EndUserDashboard in frontend/src/pages/dashboard/EndUserDashboard.tsx (add link to personal cabinet /cabinet/browse?folder=enduser/[email])
- [ ] T092 [US2] Update InternalDashboard in frontend/src/pages/dashboard/InternalDashboard.tsx (add link to file upload /cabinet/upload)
- [ ] T093 [US2] Add file upload validation in frontend/src/utils/fileValidation.ts (max size 50MB, filename sanitization)
- [ ] T094 [US2] Create PublicFolderFilter component in frontend/src/components/PublicFolderFilter.tsx (filter public folder files by date range)

**Checkpoint**: At this point, User Story 2 should be fully functional. Internal users can upload files, external users can browse and download files, versioning works, and PDF encryption is applied.

---

## Phase 5: User Story 3 - ワークフロー承認（作業・工事申請） (Priority: P3)

**Goal**: Partners submit work/construction applications, internal users process through multi-stage approval workflow (reception → approval → work start → work end), with concurrent approval handling.

**Independent Test**: A partner user submits a work application, an internal user in the reception role approves it, an internal user in the approval role approves it, and the application status transitions to "completed".

### Implementation for User Story 3

**Workflow Entities and Services**

- [X] T095 [P] [US3] Create Role entity in backend/src/models/Role.ts (id, role_name, description, created_at)
- [X] T096 [P] [US3] Create RoleMember entity in backend/src/models/RoleMember.ts (role_id, user_id, join table for N:M relationship)
- [X] T097 [P] [US3] Create WorkflowRoute entity in backend/src/models/WorkflowRoute.ts (id, route_name, node_definitions jsonb, created_at)
- [X] T098 [P] [US3] Create WorkflowApplication entity in backend/src/models/WorkflowApplication.ts (id, application_type enum, route_id, applicant_id, application_date, current_node, status enum, application_data jsonb, created_at)
- [X] T099 [P] [US3] Create WorkflowHistory entity in backend/src/models/WorkflowHistory.ts (id, application_id, node_name, processor_id, processed_at, action enum, comment)
- [X] T100 [P] [US3] Create WorkflowAttachment entity in backend/src/models/WorkflowAttachment.ts (application_id, file_id, join table for N:M relationship)
- [X] T101 [US3] Create RoleService in backend/src/services/RoleService.ts (create role, add user to role, remove user from role, get users by role)
- [X] T102 [US3] Create WorkflowApplicationService in backend/src/services/WorkflowApplicationService.ts (submit application, validate application data, save attachments to "partner/[code]/申請添付ファイル" folder)
- [X] T103 [US3] Create WorkflowApprovalService in backend/src/services/WorkflowApprovalService.ts (approve, reject, implement optimistic locking with version check, transition to next node, update history)
- [X] T104 [US3] Create WorkflowStatusService in backend/src/services/WorkflowStatusService.ts (get applications by role, get applications by partner, check concurrent access)
- [X] T105 [US3] Create WorkflowRouteService in backend/src/services/WorkflowRouteService.ts (get route by application type, get next node, check if node has assigned role)
- [X] T106 [US3] Create ConcurrentAccessService in backend/src/services/ConcurrentAccessService.ts (detect concurrent approval, send notification via WebSocket/polling)

**Workflow API Endpoints**

- [X] T107 [US3] Create WorkflowController in backend/src/controllers/WorkflowController.ts (POST /api/workflow/applications, GET /api/workflow/applications, GET /api/workflow/applications/:id, POST /api/workflow/applications/:id/approve, POST /api/workflow/applications/:id/reject, POST /api/workflow/applications/:id/complete, POST /api/workflow/applications/:id/cancel)
- [X] T108 [US3] Create workflow routes in backend/src/routes/workflowRoutes.ts (map WorkflowController, apply auth middleware, partner users can submit, internal users can process)
- [X] T109 [US3] Add TypeORM migration in backend/src/migrations/004_WorkflowTables.ts (roles, role_members, workflow_routes, workflow_applications, workflow_history, workflow_attachments)
- [X] T110 [US3] Update database seed script in backend/src/seeds/004_WorkflowRoles.ts (create workflow roles: reception_role, approval_role, work_start_role, work_end_role; create default routes for work/construction applications)

**Workflow UI**

- [X] T111 [P] [US3] Create TypeScript types in frontend/src/types/workflow.ts (WorkflowApplication, ApplicationType enum, ApplicationStatus enum, WorkflowHistory)
- [X] T112 [P] [US3] Create workflow API service in frontend/src/services/workflowService.ts (submitApplication, getApplications, getApplicationById, approveApplication, rejectApplication, completeApplication, cancelApplication)
- [X] T113 [US3] Create Zustand workflow store in frontend/src/stores/workflowStore.ts (applications list, selected application, filters, pagination state)
- [X] T114 [US3] Create WorkApplicationPage in frontend/src/pages/workflow/WorkApplicationPage.tsx (work application form with all FR-057 fields, attachment upload, submit)
- [X] T115 [US3] Create ConstructionApplicationPage in frontend/src/pages/workflow/ConstructionApplicationPage.tsx (construction application form with all FR-058 fields, attachment upload, submit)
- [X] T116 [US3] Create WorkflowDashboardPage in frontend/src/pages/workflow/WorkflowDashboardPage.tsx (list applications by current user's role, pagination 20 items/page, search filters: type, status, date range)
- [X] T117 [US3] Create ApplicationDetailPage in frontend/src/pages/workflow/ApplicationDetailPage.tsx (display application data, workflow history, attachments, action buttons: approve/reject/complete/cancel)
- [X] T118 [US3] Create ApplicationHistoryTimeline component in frontend/src/components/ApplicationHistoryTimeline.tsx (Ant Design timeline showing workflow progression)
- [X] T119 [US3] Create ApplicationSearchFilter component in frontend/src/components/ApplicationSearchFilter.tsx (filter by application type, status, date range, search button)
- [X] T120 [US3] Create ApplicationListTable component in frontend/src/components/ApplicationListTable.tsx (Ant Design table with columns: application_date, applicant, type, status, actions)
- [X] T121 [US3] Create ApprovalActionModal component in frontend/src/components/ApprovalActionModal.tsx (confirm approval/rejection, input rejection reason, optimistic locking notification)
- [X] T122 [US3] Create ConcurrentApprovalNotification component in frontend/src/components/ConcurrentApprovalNotification.tsx (toast notification when another user processed the application)
- [X] T123 [US3] Add workflow routes to frontend/src/App.tsx (partner users: /workflow/apply/work, /workflow/apply/construction; internal users: /workflow/dashboard)
- [X] T124 [US3] Update PartnerDashboard in frontend/src/pages/dashboard/PartnerDashboard.tsx (add links to work/construction application forms, show list of own applications)
- [X] T125 [US3] Update InternalDashboard in frontend/src/pages/dashboard/InternalDashboard.tsx (show workflow dashboard with pending count by role)
- [X] T126 [US3] Implement application data validation in frontend/src/utils/applicationValidation.ts (required fields, date ranges, phone formats)
- [X] T127 [US3] Add polling or WebSocket integration in frontend/src/services/notificationService.ts (poll for concurrent access notifications every 5 seconds)

**Checkpoint**: At this point, User Story 3 should be fully functional. Partners can submit applications, internal users can process through workflow stages, concurrent approvals are handled, and applications complete successfully.

---

## Phase 6: User Story 4 - 利用者情報変更フロー (Priority: P4)

**Goal**: Registered partners and end-users can submit change requests for their profile information, administrators approve changes, and the database is updated accordingly.

**Independent Test**: A partner user submits a change request to update contact information, an administrator approves it, and the database reflects the updated information.

### Implementation for User Story 4

**Change Request Entities and Services**

- [ ] T128 [P] [US4] Create PartnerChangeRequest entity in backend/src/models/PartnerChangeRequest.ts (id, partner_id, change_type enum, change_data jsonb, status, rejection_reason, requested_by, requested_at, processed_at, processed_by)
- [ ] T129 [P] [US4] Create EndUserChangeRequest entity in backend/src/models/EndUserChangeRequest.ts (id, user_id, change_data jsonb, status, rejection_reason, requested_at, processed_at, processed_by)
- [X] T130 [US4] Create PartnerChangeService in backend/src/services/PartnerChangeService.ts (submit change request: info_update, contact_add, contact_update, contact_delete; validate min 1 contact)
- [X] T131 [US4] Create PartnerChangeApprovalService in backend/src/services/PartnerChangeApprovalService.ts (approve: apply changes to Partner and User tables, log to console; reject: update status, log reason)
- [X] T132 [US4] Create EndUserChangeService in backend/src/services/EndUserChangeService.ts (submit change request: update full_name, birth_date, address, password, pdf_encryption_password)
- [X] T133 [US4] Create EndUserChangeApprovalService in backend/src/services/EndUserChangeApprovalService.ts (approve: apply changes to UserDetail, log to console; reject: update status, log reason)

**Change Request API Endpoints**

- [X] T134 [US4] Create PartnerChangeController in backend/src/controllers/PartnerChangeController.ts (POST /api/users/partner/change-request, GET /api/users/pending-changes?type=partner)
- [X] T135 [US4] Create EndUserChangeController in backend/src/controllers/EndUserChangeController.ts (POST /api/users/enduser/change-request, GET /api/users/pending-changes?type=enduser)
- [X] T136 [US4] Create ChangeApprovalController in backend/src/controllers/ChangeApprovalController.ts (POST /api/users/changes/:id/approve, POST /api/users/changes/:id/reject)
- [X] T137 [US4] Create change request routes in backend/src/routes/changeRoutes.ts (map controllers, apply auth middleware)
- [X] T138 [US4] Add TypeORM migration in backend/src/migrations/005_ChangeRequestTables.ts (partner_change_requests, enduser_change_requests)

**Change Request UI**

- [ ] T139 [P] [US4] Create TypeScript types in frontend/src/types/changeRequest.ts (PartnerChangeRequest, EndUserChangeRequest, ChangeType enum, ChangeStatus enum)
- [ ] T140 [P] [US4] Create change request API service in frontend/src/services/changeService.ts (submitPartnerChange, submitEndUserChange, getPendingChanges, approveChange, rejectChange)
- [X] T141 [US4] Create PartnerInfoChangePage in frontend/src/pages/auth/PartnerInfoChangePage.tsx (form for partner info, 1-3 contacts with add/delete, validate min 1 contact, submit change request)
- [X] T142 [US4] Create EndUserInfoChangePage in frontend/src/pages/auth/EndUserInfoChangePage.tsx (form for enduser info: name, birth_date, address, passwords, submit change request)
- [X] T143 [US4] Create PendingChangesPage in frontend/src/pages/admin/PendingChangesPage.tsx (list pending change requests with tabs for partner/enduser, approve/reject buttons)
- [X] T144 [US4] Create ChangeDetailModal component in frontend/src/components/ChangeDetailModal.tsx (display change details side-by-side: current vs requested, approve/reject actions)
- [X] T145 [US4] Add change request routes to frontend/src/App.tsx (partner: /profile/change, enduser: /profile/change, admin: /admin/changes)
- [X] T146 [US4] Update PartnerDashboard in frontend/src/pages/dashboard/PartnerDashboard.tsx (add link to profile change page)
- [X] T147 [US4] Update EndUserDashboard in frontend/src/pages/dashboard/EndUserDashboard.tsx (add link to profile change page)
- [X] T148 [US4] Update AdminDashboard in frontend/src/pages/dashboard/AdminDashboard.tsx (add pending changes count, link to changes page)
- [X] T149 [US4] Add contact management validation in frontend/src/utils/contactValidation.ts (min 1 contact, unique emails, password policy)

**Checkpoint**: At this point, User Story 4 should be fully functional. Users can submit change requests, administrators can approve/reject them, and data is updated correctly.

---

## Phase 7: User Story 5 - 権限管理とアクセス制御 (Priority: P5)

**Goal**: Administrators configure screen permissions and folder permissions at multiple levels (user, role, partner, user_type), with proper inheritance and priority resolution.

**Independent Test**: An administrator assigns folder permissions to a role, and users in that role can access the specified folder according to the permission level.

### Implementation for User Story 5

**Permission Entities and Services**

- [ ] T150 [P] [US5] Create ScreenPermission entity in backend/src/models/ScreenPermission.ts (id, screen_id, permission_name enum, entity_type enum, entity_id, created_at)
- [ ] T151 [P] [US5] Create FolderPermission entity in backend/src/models/FolderPermission.ts (id, folder_id, permission_name enum, entity_type enum, entity_id, created_at)
- [X] T152 [US5] Create PermissionResolutionService in backend/src/services/PermissionResolutionService.ts (resolve permission: check user > role > partner > user_type priority, cache in memory)
- [X] T153 [US5] Create ScreenPermissionService in backend/src/services/ScreenPermissionService.ts (assign screen permission, check screen access, list user screens)
- [X] T154 [US5] Create FolderPermissionService in backend/src/services/FolderPermissionService.ts (assign folder permission, check folder access, inherit parent folder permissions, override with child)
- [X] T155 [US5] Update authorization middleware in backend/src/middleware/authorize.ts (use PermissionResolutionService for screen and folder access checks)

**Permission API Endpoints**

- [X] T156 [US5] Create PermissionController in backend/src/controllers/PermissionController.ts (POST /api/permissions/screen, POST /api/permissions/folder, GET /api/permissions/user/:id, DELETE /api/permissions/:id)
- [X] T157 [US5] Create permission routes in backend/src/routes/permissionRoutes.ts (map PermissionController, admin-only access)
- [X] T158 [US5] Add TypeORM migration in backend/src/migrations/006_PermissionTables.ts (screen_permissions, folder_permissions)
- [X] T159 [US5] Update database seed script in backend/src/seeds/005_DefaultPermissions.ts (set default permissions: admin all access, internal users cabinet_operator, partners read-only to own folders, endusers read-only to own folders)

**Permission Management UI**

- [ ] T160 [P] [US5] Create TypeScript types in frontend/src/types/permission.ts (ScreenPermission, FolderPermission, PermissionLevel enum, EntityType enum)
- [ ] T161 [P] [US5] Create permission API service in frontend/src/services/permissionService.ts (assignScreenPermission, assignFolderPermission, getUserPermissions, deletePermission)
- [X] T162 [US5] Create RoleManagementPage in frontend/src/pages/admin/RoleManagementPage.tsx (create/edit roles, add/remove users from roles, assign screen permissions to roles)
- [X] T163 [US5] Create FolderPermissionPage in frontend/src/pages/admin/FolderPermissionPage.tsx (folder tree, assign permissions by role/user/partner/user_type, show inherited permissions)
- [X] T164 [US5] Create PermissionAssignmentModal component in frontend/src/components/PermissionAssignmentModal.tsx (select entity: user/role/partner/user_type, select permission level: read/write)
- [X] T165 [US5] Create UserPermissionViewer component in frontend/src/components/UserPermissionViewer.tsx (display all permissions for a user, show priority resolution)
- [X] T166 [US5] Add permission routes to frontend/src/App.tsx (admin: /admin/roles, /admin/folder-permissions)
- [X] T167 [US5] Update AdminDashboard in frontend/src/pages/dashboard/AdminDashboard.tsx (add links to role management and folder permissions)
- [X] T168 [US5] Update FileBrowserPage in frontend/src/pages/cabinet/FileBrowserPage.tsx (hide folders/files based on folder permissions)
- [X] T169 [US5] Update Layout component in frontend/src/components/Layout.tsx (hide menu items based on screen permissions)
- [X] T170 [US5] Add permission check HOC in frontend/src/components/withPermission.tsx (wrap components to conditionally render based on permissions)

**Checkpoint**: At this point, User Story 5 should be fully functional. Administrators can manage roles and permissions, users see only what they're authorized to access, and permissions are correctly resolved with inheritance and priority.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T171 [P] Add comprehensive logging in backend/src/utils/logger.ts (Winston logger, log to console and file, log levels: error, warn, info, debug)
- [X] T172 [P] Add request logging middleware in backend/src/middleware/requestLogger.ts (Morgan HTTP request logging)
- [X] T173 [P] Implement pagination utility in backend/src/utils/pagination.ts (standardized pagination: default 20, options 20/50/100)
- [X] T174 [P] Implement search/filter utility in backend/src/utils/search.ts (build TypeORM query with filters, response time target: 3 seconds)
- [X] T175 [P] Add file type icon mapping in frontend/src/utils/fileIcons.ts (map file extensions to Ant Design icons)
- [X] T176 [P] Add date formatting utility in frontend/src/utils/dateFormat.ts (format timestamps to Japanese date format)
- [X] T177 [P] Create ErrorBoundary component in frontend/src/components/ErrorBoundary.tsx (catch React errors, display error page)
- [X] T178 [P] Create LoadingSpinner component in frontend/src/components/LoadingSpinner.tsx (reusable Ant Design spinner)
- [X] T179 [P] Create ConfirmDialog component in frontend/src/components/ConfirmDialog.tsx (reusable confirmation modal for destructive actions)
- [X] T180 Add performance monitoring in backend/src/middleware/performanceMonitor.ts (log slow queries >3 seconds, log memory usage)
- [X] T181 Add database connection pooling configuration in backend/src/config/database.ts (pool size: 20, idle timeout: 30s)
- [X] T182 Add frontend error tracking in frontend/src/utils/errorTracking.ts (log errors to console, prepare for external service integration)
- [X] T183 Create README.md at repository root (project overview, setup instructions, reference to quickstart.md)
- [X] T184 [P] Create API documentation page in backend/docs/API.md (summarize endpoints, authentication, error codes)
- [X] T185 [P] Create user guide in frontend/docs/USER_GUIDE.md (screenshots and instructions for each user type)
- [X] T186 Add database backup script in backend/scripts/backup-db.sh (pg_dump script for manual backups)
- [X] T187 Add database restore script in backend/scripts/restore-db.sh (pg_restore script)
- [X] T188 Update quickstart.md validation in specs/001-approval-workflow-cabinet/quickstart.md (test all setup steps, verify environment)
- [X] T189 Create deployment checklist in docs/DEPLOYMENT.md (production readiness: HTTPS, email service, session timeout, environment variables)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational (Phase 2) - MVP target
- **User Story 2 (Phase 4)**: Depends on Foundational (Phase 2) and User Story 1 (partner/enduser folder creation)
- **User Story 3 (Phase 5)**: Depends on Foundational (Phase 2), User Story 1 (roles, users), and User Story 2 (file attachments)
- **User Story 4 (Phase 6)**: Depends on Foundational (Phase 2) and User Story 1 (partner/enduser entities)
- **User Story 5 (Phase 7)**: Depends on Foundational (Phase 2), User Story 1 (roles), and User Story 2 (folders)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories - **MVP CANDIDATE**
- **User Story 2 (P2)**: Depends on User Story 1 for folder creation during partner/enduser approval
- **User Story 3 (P3)**: Depends on User Story 1 for roles/users and User Story 2 for file attachments
- **User Story 4 (P4)**: Depends on User Story 1 for partner/enduser entities - Can proceed independently
- **User Story 5 (P5)**: Depends on User Story 1 for roles and User Story 2 for folder structure - Enhances all stories

### Within Each User Story

- Entities before services
- Services before controllers
- Controllers before routes
- Backend complete before frontend (or parallel if different developers)
- Migration and seed after entities
- Pages before components (or parallel if reusable components identified first)
- API service layer before UI pages

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes:
  - User Story 1 can start immediately
  - User Story 4 can start in parallel with User Story 2 (independent)
  - User Story 2 and User Story 3 must be sequential (US3 depends on US2 attachments)
  - User Story 5 can start after User Stories 1 and 2 complete
- Within each user story, all tasks marked [P] can run in parallel
- Backend and Frontend tasks within a story can proceed in parallel if team has both backend and frontend developers

---

## Parallel Example: User Story 1

### Backend Entities (can run in parallel)
```bash
Task T034: Partner entity
Task T035: PartnerRegistrationRequest entity
Task T036: EndUserRegistrationRequest entity
```

### Frontend Pages (can run in parallel after API services are complete)
```bash
Task T049: PartnerRegistrationPage
Task T050: EndUserRegistrationPage
Task T056: AdminDashboard
Task T057: InternalDashboard
Task T058: PartnerDashboard
Task T059: EndUserDashboard
```

---

## Parallel Example: User Story 2

### Backend Entities (can run in parallel)
```bash
Task T063: CabinetFolder entity
Task T064: CabinetFile entity
Task T065: CabinetFileData entity
```

### Frontend Types and Services (can run in parallel)
```bash
Task T078: TypeScript types for cabinet
Task T079: Cabinet API service
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Partner registration flow
   - End-user registration flow
   - Administrator approval workflow
   - Login and dashboard access
5. Deploy/demo if ready

**MVP Validation Criteria**:
- ✅ Partner can self-register with 1-3 contacts
- ✅ End-user can self-register
- ✅ Administrator can approve/reject registrations
- ✅ Approved users can login and see role-based dashboards
- ✅ Partner codes are auto-generated in range 20000-29999
- ✅ Email notifications logged to console

---

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo (File cabinet working)
4. Add User Story 3 → Test independently → Deploy/Demo (Workflow complete)
5. Add User Story 4 → Test independently → Deploy/Demo (Profile changes working)
6. Add User Story 5 → Test independently → Deploy/Demo (Full permission system)
7. Polish phase → Final improvements
8. Each story adds value without breaking previous stories

---

### Parallel Team Strategy

With multiple developers:

1. **Team completes Setup + Foundational together** (critical path)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (backend + frontend)
   - **Developer B**: Can start User Story 4 in parallel (independent)
3. After User Story 1 completes:
   - **Developer A**: User Story 2
   - **Developer B**: Continue User Story 4 or help with User Story 2
4. After User Story 2 completes:
   - **Developer A**: User Story 3 (depends on US2 attachments)
   - **Developer B**: User Story 5 (depends on US1 and US2)
5. Polish phase: Team reviews and improves together

**Backend/Frontend Split Strategy**:
- **Backend Developer**: Focus on entities, services, controllers, migrations
- **Frontend Developer**: Focus on pages, components, API services, stores
- Coordinate on API contracts and data types
- Backend should stay 1-2 tasks ahead to provide working endpoints for frontend

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Tests are NOT included (not requested in specification)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Database migrations numbered sequentially to maintain order
- Seed scripts create initial data required for testing
- Console email logging used for pilot (no actual email service)
- File size limit: 50MB enforced in Multer middleware
- Folder depth limit: 5 levels enforced in service layer
- File version limit: 999 versions enforced in service layer
- Partner code range: 20000-29999 enforced with PostgreSQL SEQUENCE and CHECK constraint
- JWT stored in httpOnly cookies for security
- Password policy: 8+ characters, uppercase, lowercase, digit
- Pagination defaults: Dashboard 20/page, File list 50/page
- Search response time target: <3 seconds
- Japanese UI text (English for technical terms like ID, API)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
