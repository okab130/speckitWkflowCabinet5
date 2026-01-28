# Quickstart Guide: Approval Workflow Cabinet System

**Target Audience**: Developers setting up the project for the first time

This guide walks you through setting up the development environment, running the application, and understanding the key workflows.

---

## Prerequisites

- **Node.js**: 18.x or later
- **npm**: 9.x or later
- **Docker**: For PostgreSQL database
- **Git**: For version control

---

## 1. Initial Setup

### Clone Repository
```bash
git clone <repository-url>
cd speckitWkflowCabinet5
git checkout 001-approval-workflow-cabinet
```

### Start PostgreSQL Database
```bash
# Start database container
docker-compose up -d

# Verify database is running
docker ps | grep db

# Expected output:
# CONTAINER ID   IMAGE         ... NAMES
# abc123...      postgres:15   ... db
```

**Database Connection Details**:
- Host: `localhost:5432`
- Database: `postgres`
- Schema: `wkflowcab5`
- User: `postgres`
- Password: `pass`

---

## 2. Backend Setup

### Install Dependencies
```bash
cd backend
npm install
```

### Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env if needed (defaults should work)
# DATABASE_URL=postgresql://postgres:pass@localhost:5432/postgres
# DATABASE_SCHEMA=wkflowcab5
# JWT_SECRET=your-secret-key-change-in-production
# JWT_EXPIRES_IN=24h
# NODE_ENV=development
# PORT=3001
# FRONTEND_URL=http://localhost:3000
```

### Run Database Migrations
```bash
# Generate initial migration from entities
npm run migration:generate -- InitialSchema

# Run migrations
npm run migration:run

# Seed initial data (admin user, roles, folders)
npm run seed
```

**Default Admin Credentials** (created by seed):
- Email: `admin@example.com`
- Password: `Admin123`

### Start Backend Server
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm run build
npm start

# Expected output:
# Server listening on http://localhost:3001
# Database connected to schema: wkflowcab5
```

---

## 3. Frontend Setup

### Install Dependencies
```bash
cd ../frontend
npm install
```

### Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env if needed (defaults should work)
# REACT_APP_API_URL=http://localhost:3001/api
```

### Start Frontend Development Server
```bash
# For Vite-based setup
npm run dev

# Browser will automatically open http://localhost:5173
# Expected output:
# VITE v5.0.10 ready in 234 ms
# ➜  Local:   http://localhost:5173/
```

---

## 4. Verify Setup (Phase 8 Verification)

### Login as Admin
1. Open browser to `http://localhost:3000`
2. Click "ログイン" (Login)
3. Enter credentials:
   - Email: `admin@example.com`
   - Password: `Admin123`
4. You should see the admin dashboard

### Check API Health
```bash
# Test authentication endpoint
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123"}'

# Expected response:
# {
#   "data": {
#     "id": "...",
#     "email": "admin@example.com",
#     "userType": "admin",
#     ...
#   },
#   "message": "Login successful"
# }
```

### Check API Health
```bash
# Test authentication endpoint
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123"}'

# Expected response:
# {
#   "data": {
#     "id": "...",
#     "email": "admin@example.com",
#     "userType": "admin",
#     ...
#   },
#   "message": "Login successful"
# }

# Check health endpoint
curl http://localhost:3001/health

# Check performance metrics
curl http://localhost:3001/performance
```

### Phase 8 Utilities Verification

#### Backend Utilities

1. **Logger** (`src/utils/logger.ts`)
   ```bash
   # Should see structured logs in console
   # Logs written to backend/logs/error.log and combined.log
   ```

2. **Performance Monitor** (`src/middleware/performanceMonitor.ts`)
   ```bash
   # Check performance metrics
   curl http://localhost:3001/performance
   
   # Expected response includes:
   # - Memory usage (heapUsed, heapTotal)
   # - Database pool status
   # - Uptime
   ```

3. **Request Logger** (`src/middleware/requestLogger.ts`)
   ```bash
   # Make a request and check logs
   curl http://localhost:3001/applications
   # Should see HTTP request logged with method, status, response time
   ```

4. **Pagination Utilities** (`src/utils/pagination.ts`)
   ```bash
   # Test pagination with limit options
   curl 'http://localhost:3001/applications?page=1&limit=20'
   curl 'http://localhost:3001/applications?page=1&limit=50'
   curl 'http://localhost:3001/applications?page=1&limit=100'
   
   # Expected response includes:
   # - data array
   # - meta with page, limit, total, totalPages, hasNextPage, hasPrevPage
   ```

5. **Search Utilities** (`src/utils/search.ts`)
   ```bash
   # Test search with filters and sorting
   curl 'http://localhost:3001/files?search=document&sortBy=createdAt&sortOrder=DESC'
   # Should complete in <3 seconds
   ```

6. **Database Connection Pooling**
   ```bash
   # View pool status in performance metrics
   curl http://localhost:3001/performance | grep -A 5 database
   
   # Expected:
   # - poolSize: 20
   # - activeConnections: 1-5 (varies)
   # - idleConnections: 15-19 (varies)
   ```

#### Frontend Utilities

1. **File Icons** (`src/utils/fileIcons.ts`)
   ```typescript
   // Check in browser console:
   import { getFileIcon } from '@/utils/fileIcons';
   getFileIcon('document.pdf');  // Should return PDF icon
   getFileIcon('image.png');     // Should return image icon
   ```

2. **Date Formatting** (`src/utils/dateFormat.ts`)
   ```typescript
   // Check in browser console:
   import { formatDateJapanese } from '@/utils/dateFormat';
   formatDateJapanese(new Date()); // Should return: 2024年1月15日 (月)
   ```

3. **Error Boundary** (`src/components/ErrorBoundary.tsx`)
   ```bash
   # Wrap app in ErrorBoundary and test error handling
   # Throw an error in a component to see error page
   ```

4. **Loading Spinner** (`src/components/LoadingSpinner.tsx`)
   ```bash
   # Check file upload page - should show spinner during upload
   # Check any async operation - should display loading state
   ```

5. **Confirm Dialog** (`src/components/ConfirmDialog.tsx`)
   ```bash
   # Try to delete a file - should show confirmation dialog
   # Try to reject an application - should show confirmation dialog
   ```

6. **Error Tracking** (`src/utils/errorTracking.ts`)
   ```typescript
   // Check in browser console:
   import { errorTracker } from '@/utils/errorTracking';
   errorTracker.logError(new Error('Test error'), 'error');
   errorTracker.getBreadcrumbs(); // Should show breadcrumb trail
   ```

---

## 5. Documentation Review

### Project Documentation

Phase 8 adds comprehensive documentation:

1. **[README.md](../../README.md)** - Project overview and quick start
   - Features overview
   - Tech stack
   - Project structure
   - Environment variables
   - Development workflow

2. **[API Documentation](../../backend/docs/API.md)** - Complete API reference
   - Authentication (Bearer tokens, login)
   - Endpoints summary (applications, files, folders, permissions, etc.)
   - HTTP status codes and error responses
   - Rate limiting
   - Pagination and search
   - Response time expectations

3. **[User Guide](../../frontend/docs/USER_GUIDE.md)** - End-user documentation
   - Login and navigation
   - User roles and permissions
   - File and folder management
   - Application submission workflows
   - Approval workflows
   - Reports and analytics
   - Tips and troubleshooting

4. **[Deployment Guide](../../docs/DEPLOYMENT.md)** - Production deployment checklist
   - Security configuration (HTTPS, JWT, CORS)
   - Database setup and backups
   - Container configuration
   - Monitoring and alerting
   - Disaster recovery procedures
   - Pre-deployment testing checklist

### Database Backup/Restore Scripts

Two bash scripts for database operations:

1. **[backup-db.sh](../../backend/scripts/backup-db.sh)**
   ```bash
   # Manual backup
   ./backend/scripts/backup-db.sh
   
   # Backup with custom name
   ./backend/scripts/backup-db.sh my_backup
   
   # Automated via cron
   0 2 * * * /home/app/backend/scripts/backup-db.sh >> /var/log/db-backup.log 2>&1
   ```

2. **[restore-db.sh](../../backend/scripts/restore-db.sh)**
   ```bash
   # Restore from backup
   ./backend/scripts/restore-db.sh backups/backup_20240115_120000.sql.gz
   
   # Restore to specific database
   ./backend/scripts/restore-db.sh backups/backup_20240115_120000.sql.gz my_database
   ```

---

## 6. Key User Workflows

### Workflow 1: Partner Registration

**As a Partner (Self-Service)**:
1. Go to `http://localhost:3000/register/partner`
2. Fill registration form:
   - Company name: "ABC Corporation"
   - Address: "Tokyo, Shibuya 1-2-3"
   - PDF encryption password: "Password123"
   - Contact 1: name, email, password
3. Click "登録依頼" (Submit Registration)
4. Status: "承認待ち" (Awaiting Approval)

**As Admin (Approver)**:
1. Login as admin
2. Go to "利用者管理" → "承認待ち取引先" (Pending Partners)
3. Select the registration request
4. Review details and click "承認" (Approve)
5. System automatically:
   - Generates partner code (e.g., 20001)
   - Creates folder `/partner/20001`
   - Creates user accounts for contacts
   - Displays success message

**As Partner User (After Approval)**:
1. Login with contact email/password
2. Dashboard shows partner-specific view
3. Access `/partner/20001` folder in cabinet

### Workflow 2: File Upload to Partner Cabinet

**As Cabinet Operator**:
1. Login as cabinet operator (or admin)
2. Go to "キャビネット" → "ファイル登録" (File Upload)
3. Select:
   - Folder type: "partner"
   - Partner ID: 20001
   - File: Upload a PDF
   - Encryption: Enable (checkbox)
4. Click "アップロード" (Upload)
5. File saved with metadata and version 1

**As Partner User**:
1. Login as partner contact
2. Go to "キャビネット" → "自社フォルダ" (My Company Folder)
3. See uploaded file in list
4. Click "ダウンロード" (Download)
5. PDF downloaded with encryption (using partner's password)

### Workflow 3: Work Application Submission

**As Partner User**:
1. Login as partner contact
2. Go to "申請" → "作業申請" (Work Application)
3. Fill form:
   - Application date, work type, project number
   - Work details, schedule, location, workers
   - Department, contact person
4. Attach files (optional)
5. Click "申請" (Submit)
6. Application enters workflow (status: "submitted")

**As Reception Role User**:
1. Login as reception role member
2. Go to "ダッシュボード" (Dashboard)
3. See "申請済み" (Submitted) applications
4. Click on application to view details
5. Click "承認" (Approve) or "却下" (Reject with reason)
6. If approved: Status → "reception_done", moves to approval role

**As Approval Role User**:
1. Dashboard shows "受付完了" (Reception Done) applications
2. Review application
3. Click "承認" (Approve)
4. Status → "approved", moves to work_start role (or completes if role not set)

**Concurrent Approval Scenario**:
- User A and User B both view same application
- User A clicks "承認" first → Success
- User B clicks "承認" → Error: "この申請は既に処理されました" (Already processed)
- User B's screen immediately shows toast notification

---

## 6. Development Commands

### Backend
```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format

# Generate new migration
npm run migration:generate -- MigrationName

# Revert last migration
npm run migration:revert

# Database seed (reset + seed)
npm run seed:refresh
```

### Frontend
```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Build for production
npm run build

# Lint code
npm run lint

# Format code
npm run format
```

### Docker
```bash
# Stop database
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v

# View database logs
docker logs db

# Access PostgreSQL shell
docker exec -it db psql -U postgres -d postgres
```

---

## 7. Project Structure Overview

```
speckitWkflowCabinet5/
├── backend/
│   ├── src/
│   │   ├── models/           # TypeORM entities
│   │   │   ├── User.ts
│   │   │   ├── Partner.ts
│   │   │   ├── CabinetFile.ts
│   │   │   └── WorkflowApplication.ts
│   │   ├── services/         # Business logic
│   │   │   ├── authService.ts
│   │   │   ├── cabinetService.ts
│   │   │   └── workflowService.ts
│   │   ├── controllers/      # Route handlers
│   │   │   ├── authController.ts
│   │   │   ├── cabinetController.ts
│   │   │   └── workflowController.ts
│   │   ├── middleware/       # Auth, validation, errors
│   │   │   ├── authMiddleware.ts
│   │   │   ├── validationMiddleware.ts
│   │   │   └── errorMiddleware.ts
│   │   ├── config/           # Configuration
│   │   │   ├── database.ts
│   │   │   └── jwt.ts
│   │   ├── utils/            # Helpers
│   │   │   ├── pdfEncryption.ts
│   │   │   └── fileValidation.ts
│   │   └── server.ts         # Express app
│   ├── migrations/           # Database migrations
│   ├── seeds/                # Seed data scripts
│   └── tests/                # Test files
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   │   ├── common/       # Buttons, inputs, modals
│   │   │   ├── forms/        # Form components
│   │   │   └── tables/       # Data tables
│   │   ├── pages/            # Route pages
│   │   │   ├── auth/         # Login, registration
│   │   │   ├── dashboard/    # Role dashboards
│   │   │   ├── cabinet/      # File management
│   │   │   ├── workflow/     # Applications
│   │   │   └── admin/        # Administration
│   │   ├── services/         # API clients
│   │   │   ├── authService.ts
│   │   │   ├── cabinetService.ts
│   │   │   └── workflowService.ts
│   │   ├── stores/           # Zustand stores
│   │   │   ├── authStore.ts
│   │   │   ├── cabinetStore.ts
│   │   │   └── workflowStore.ts
│   │   ├── hooks/            # Custom hooks
│   │   │   └── usePermission.ts
│   │   ├── types/            # TypeScript types
│   │   └── App.tsx           # Main app
│   └── tests/                # Component tests
│
├── specs/                    # Specifications
│   └── 001-approval-workflow-cabinet/
│       ├── spec.md           # Feature specification
│       ├── plan.md           # Implementation plan
│       ├── research.md       # Technical research
│       ├── data-model.md     # Data model
│       ├── quickstart.md     # This file
│       └── contracts/        # API contracts
│           └── openapi.yaml
│
├── docker-compose.yml        # Database setup
└── .env.example              # Environment template
```

---

## 8. Common Issues & Solutions

### Database Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure Docker database is running
```bash
docker-compose up -d
docker ps  # Verify "db" container is running
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Solution**: Kill process using port or change port
```bash
# Kill process
lsof -ti:3001 | xargs kill -9

# Or change PORT in backend/.env
```

### Migration Failed
```
QueryFailedError: relation "users" already exists
```
**Solution**: Reset database and re-run migrations
```bash
docker-compose down -v
docker-compose up -d
cd backend
npm run migration:run
npm run seed
```

### JWT Token Invalid
```
Error: jwt malformed
```
**Solution**: Clear browser cookies and re-login
```javascript
// In browser console:
document.cookie.split(";").forEach(c => {
  document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
});
```

### File Upload Too Large
```
Error: File size exceeds limit
```
**Solution**: Check file size (<50MB) and verify Express `body-parser` config
```typescript
// backend/src/server.ts
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
```

---

## 9. Testing Strategy

### Unit Tests
```bash
# Backend: Test services in isolation
cd backend
npm test -- authService.test.ts

# Frontend: Test components
cd frontend
npm test -- LoginForm.test.tsx
```

### Integration Tests
```bash
# Backend: Test API endpoints
cd backend
npm test -- auth.integration.test.ts
```

### Manual Testing Checklist
- [ ] Partner registration flow (self-service → approval)
- [ ] End-user registration flow
- [ ] File upload with versioning (same filename)
- [ ] File download with PDF encryption
- [ ] Work application submission → multi-stage approval
- [ ] Concurrent approval (2 users, same application)
- [ ] Permission checks (partner accessing other partner's folder)
- [ ] Dashboard filtering (status, date range)
- [ ] Pagination (20/50/100 items per page)

---

## 10. Next Steps

After completing this quickstart:

1. **Read Specifications**:
   - [spec.md](./spec.md) - Full requirements
   - [data-model.md](./data-model.md) - Entity details
   - [research.md](./research.md) - Technical decisions

2. **Review API Contracts**:
   - [openapi.yaml](./contracts/openapi.yaml)
   - Import into Postman or Swagger UI

3. **Explore Codebase**:
   - Backend: Start with `server.ts` → controllers → services
   - Frontend: Start with `App.tsx` → pages → components

4. **Run Test Suite**:
   ```bash
   # Run all tests
   cd backend && npm test
   cd frontend && npm test
   ```

5. **Development Workflow**:
   - Create feature branch from `001-approval-workflow-cabinet`
   - Write tests first (TDD)
   - Implement feature
   - Run linter and tests
   - Create PR for review

---

## 11. Support & Resources

### Documentation
- **API Reference**: See `contracts/openapi.yaml`
- **Database Schema**: See `data-model.md`
- **Design Guidelines**: See `画面デザインガイドライン(要約版)_express_react.md`

### Useful Commands
```bash
# View all npm scripts
npm run

# Check TypeScript types
npx tsc --noEmit

# Generate API client from OpenAPI
npx openapi-generator-cli generate -i contracts/openapi.yaml -g typescript-axios -o frontend/src/api

# Database query
docker exec -it db psql -U postgres -d postgres -c "SELECT * FROM wkflowcab5.users;"
```

### Troubleshooting
For issues not covered here:
1. Check application logs (console output)
2. Check database logs: `docker logs db`
3. Verify environment variables in `.env`
4. Clear browser cache and cookies
5. Restart backend/frontend servers

---

## Quick Reference Card

| Command | Purpose |
|---------|---------|
| `docker-compose up -d` | Start database |
| `npm run dev` (backend) | Start API server |
| `npm start` (frontend) | Start React app |
| `npm test` | Run tests |
| `npm run migration:run` | Apply migrations |
| `npm run seed` | Seed initial data |
| `npm run lint` | Check code style |

| URL | Purpose |
|-----|---------|
| `http://localhost:3000` | Frontend UI |
| `http://localhost:3001/api` | Backend API |
| `http://localhost:5432` | PostgreSQL |

| Default User | Email | Password | Role |
|--------------|-------|----------|------|
| Admin | `admin@example.com` | `Admin123` | admin |

---

**Estimated Setup Time**: 15-20 minutes (excluding npm install)

For questions or issues, refer to [spec.md](./spec.md) or contact the development team.
