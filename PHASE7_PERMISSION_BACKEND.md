# Phase 7 - Permission Management Backend Implementation Guide

## 📋 Overview
Complete backend implementation of granular permission management for the Approval Workflow Cabinet system with support for:
- Screen-level permissions
- Folder-level permissions with hierarchical inheritance
- Priority-based permission resolution (user > role > partner > user_type)
- In-memory caching with automatic expiration
- Admin-only permission management
- Comprehensive audit tracking

## 📁 Files Created

### Total: 10 Files Across 4 Layers

#### **Layer 1: Entities (Models)** - 2 files

##### 1. `backend/src/models/ScreenPermission.ts` (T150)
Represents screen/page-level permissions
```typescript
- id: UUID (primary key)
- screenId: string (e.g., 'cabinet', 'users', 'settings')
- permissionName: ScreenPermissionName enum
  - VIEW, CREATE, EDIT, DELETE, APPROVE, MANAGE
- entityType: PermissionEntityType enum
  - USER, ROLE, PARTNER, USER_TYPE
- entityId: string (UUID or user_type string)
- grantedAt: timestamp
- grantedBy: UUID (admin who granted it)
- createdAt, updatedAt: timestamps
- Indexes: [(screen_id, entity_type, entity_id), (entity_id, entity_type)]
```

##### 2. `backend/src/models/FolderPermission.ts` (T151)
Represents folder-level permissions with inheritance support
```typescript
- id: UUID (primary key)
- folderId: UUID (foreign key → cabinet_folders)
- permissionName: FolderPermissionName enum
  - READ, WRITE
- entityType: FolderPermissionEntityType enum
  - USER, ROLE, PARTNER, USER_TYPE
- entityId: string (UUID or user_type string)
- isInherited: boolean (tracks permission source)
- grantedAt: timestamp
- grantedBy: UUID (admin who granted it)
- createdAt, updatedAt: timestamps
- Indexes: [(folder_id, entity_type, entity_id), (is_inherited)]
- Foreign Key: folder_id → cabinet_folders (CASCADE delete)
```

#### **Layer 2: Services** - 3 files

##### 3. `backend/src/services/PermissionResolutionService.ts` (T152)
Resolves permissions with priority and caching
```typescript
Key Features:
- Priority-based resolution: user > role > partner > user_type
- In-memory cache (5-minute TTL by default)
- Main Methods:
  - resolveScreenPermission(userId, screenId, permissionName)
  - resolveFolderPermission(userId, folderId, permissionName)
  - clearCache(), invalidateCacheEntry()
- Returns: PermissionResolution { granted, reason, priority }
```

Permission Resolution Flow:
```
1. Check cache → return if valid
2. Check user-specific permission
3. Check role-based permissions (all user roles)
4. Check partner-based permission
5. Check user-type permission
6. For folders: Check inheritance from parent
7. Return resolution with priority level
```

##### 4. `backend/src/services/ScreenPermissionService.ts` (T153)
Manages screen-level permissions
```typescript
Methods:
- assignScreenPermission(screenId, permissionName, entityType, entityId, grantedBy)
- hasScreenPermission(screenId, permissionName, entityType, entityId)
- getUserScreens(userId) → string[]
- getScreenPermissions(screenId) → ScreenPermission[]
- getEntityPermissions(entityType, entityId) → ScreenPermission[]
- revokeScreenPermission(permissionId)
- revokeScreenPermissionsByEntity(screenId, entityType, entityId)
```

##### 5. `backend/src/services/FolderPermissionService.ts` (T154)
Manages folder-level permissions with inheritance
```typescript
Methods:
- assignFolderPermission(folderId, permissionName, entityType, entityId, grantedBy)
- hasFolderPermission(folderId, permissionName, entityType, entityId)
- getUserFolders(userId) → string[]
- inheritParentPermissions(folderId) → number (inherited count)
- overrideInheritedPermission(folderId, permissionName, entityType, entityId)
- removeInheritedPermission(folderId, permissionName, entityType, entityId)
- revokeChildPermissions(folderId, entityType, entityId, includeNonInherited)
- revokeFolderPermission(permissionId)
- revokeFolderPermissionsByEntity(folderId, entityType, entityId)

Permission Inheritance:
- Parent permissions automatically flow to children
- Children can override inherited permissions
- Supports cascade revocation
```

#### **Layer 3: Controllers** - 1 file

##### 6. `backend/src/controllers/PermissionController.ts` (T155)
REST API endpoints for permission management
```typescript
Exported Methods:
1. assignScreenPermission(POST)
2. assignFolderPermission(POST)
3. getUserPermissions(GET)
4. revokePermission(DELETE)
5. checkScreenPermission(GET)
6. checkFolderPermission(GET)

Validations:
- Authentication required (except some checks)
- Admin-only for assignment and revocation
- Enum validation for permission names and entity types
- Cache invalidation on changes
```

#### **Layer 4: Routes** - 1 file

##### 7. `backend/src/routes/permissionRoutes.ts` (T156)
REST API route definitions
```
POST   /api/permissions/screen              → assignScreenPermission (admin)
POST   /api/permissions/folder              → assignFolderPermission (admin)
GET    /api/permissions/user/:userId        → getUserPermissions
GET    /api/permissions/check/screen        → checkScreenPermission
GET    /api/permissions/check/folder        → checkFolderPermission
DELETE /api/permissions/:permissionId       → revokePermission (admin, ?type=screen|folder)
```

#### **Layer 5: Migrations** - 1 file

##### 8. `backend/src/migrations/006_PermissionTables.ts` (T157)
Database schema and indexes
```sql
CREATE TABLE screen_permissions (
  id UUID PRIMARY KEY,
  screen_id VARCHAR(255),
  permission_name ENUM (view, create, edit, delete, approve, manage),
  entity_type ENUM (user, role, partner, user_type),
  entity_id VARCHAR(255),
  granted_at TIMESTAMP,
  granted_by UUID,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE folder_permissions (
  id UUID PRIMARY KEY,
  folder_id UUID (FK),
  permission_name ENUM (read, write),
  entity_type ENUM (user, role, partner, user_type),
  entity_id VARCHAR(255),
  is_inherited BOOLEAN,
  granted_at TIMESTAMP,
  granted_by UUID,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

Indexes:
- screen_permissions: (screen_id, entity_type, entity_id), (entity_id, entity_type), etc.
- folder_permissions: (folder_id, entity_type, entity_id), (entity_id, entity_type), (is_inherited), etc.
```

#### **Layer 6: Seeds** - 1 file

##### 9. `backend/src/seeds/005_DefaultPermissions.ts` (T158)
Initial permission seeding for system users
```typescript
Screen Permissions:
- Admins: All permissions on all screens
- Internal: view, create, edit on cabinet, workflows
- Partners: view on cabinet, workflows
- End users: view on cabinet, workflows

Folder Permissions:
- /public folder:
  - Admins: write
  - Internal: write
  - Partners: read
  - End users: read
- Partner folders: read for respective partner
- End user folders: read for respective user
```

#### **Layer 7: Middleware Updates** - 2 files

##### 10. `backend/src/middleware/authorize.ts` (T159)
Enhanced authorization middleware with permission resolution
```typescript
New Functions:
- requireScreenPermission(screenId, permissionName)
- requireFolderPermission(folderId, permissionName)

Features:
- Async middleware supporting PermissionResolutionService
- Priority-based permission checks
- Dynamic permission resolution
- Works with existing authentication

Existing Functions:
- authorize(...allowedTypes)
- requirePermission(permission)
- requireAdmin, requireInternal, requirePartner, requireEndUser
```

##### 11. `backend/src/server.ts` (Integration)
Register permission routes
```typescript
const permissionRoutes = require('./routes/permissionRoutes').default;
app.use('/api/permissions', permissionRoutes);
```

##### 12. `backend/src/seeds/index.ts` (Integration)
Include default permissions seeding
```typescript
import { seedDefaultPermissions } from './005_DefaultPermissions';
// Added to runSeeds()
await seedDefaultPermissions();
```

## 🔐 Permission Model

### Permission Hierarchy
```
┌─────────────────────────────────────────┐
│  User-Type Permissions (Lowest Priority)│
│  Applied to: admin, internal, partner, enduser
└─────────────────────────────────────────┘
              ↑
┌─────────────────────────────────────────┐
│  Partner-Level Permissions               │
│  Applied to: Specific partner organization
└─────────────────────────────────────────┘
              ↑
┌─────────────────────────────────────────┐
│  Role-Based Permissions                  │
│  Applied to: Users with specific roles
└─────────────────────────────────────────┘
              ↑
┌─────────────────────────────────────────┐
│  User-Specific Permissions (Highest)    │
│  Applied to: Individual user UUID
└─────────────────────────────────────────┘
```

### Screen Permissions
- **VIEW**: Can view/access screen
- **CREATE**: Can create new items
- **EDIT**: Can modify existing items
- **DELETE**: Can remove items
- **APPROVE**: Can approve workflows/requests
- **MANAGE**: Can manage permissions and settings

### Folder Permissions
- **READ**: Can view and access folder
- **WRITE**: Can modify, upload, and manage contents

### Entity Types
- **USER**: Individual user (by UUID)
- **ROLE**: Role group (by role UUID)
- **PARTNER**: Partner organization (by partner UUID)
- **USER_TYPE**: User category (admin, internal, partner, enduser)

## 🚀 API Usage Examples

### 1. Assign Screen Permission
```bash
curl -X POST http://localhost:3001/api/permissions/screen \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "screenId": "cabinet",
    "permissionName": "view",
    "entityType": "role",
    "entityId": "cabinet-operator-role-uuid"
  }'
```

### 2. Assign Folder Permission
```bash
curl -X POST http://localhost:3001/api/permissions/folder \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "folderId": "folder-uuid",
    "permissionName": "read",
    "entityType": "partner",
    "entityId": "partner-uuid"
  }'
```

### 3. Check User Permissions
```bash
curl -X GET "http://localhost:3001/api/permissions/user/user-uuid" \
  -H "Authorization: Bearer <token>"
```

### 4. Check Screen Permission
```bash
curl -X GET "http://localhost:3001/api/permissions/check/screen?screenId=cabinet&permissionName=view" \
  -H "Authorization: Bearer <token>"
```

### 5. Check Folder Permission
```bash
curl -X GET "http://localhost:3001/api/permissions/check/folder?folderId=folder-uuid&permissionName=read" \
  -H "Authorization: Bearer <token>"
```

### 6. Revoke Permission
```bash
curl -X DELETE "http://localhost:3001/api/permissions/permission-uuid?type=screen" \
  -H "Authorization: Bearer <admin-token>"
```

## 💾 Database Schema Details

### screen_permissions Table
```
┌──────────────────────────────────────────────────┐
│ screen_permissions                               │
├────────────┬──────────────┬──────────────────────┤
│ id         │ UUID PK      │ Primary Key          │
│ screen_id  │ VARCHAR(255) │ Screen identifier    │
│ permission │ ENUM         │ view, create, etc.   │
│ entity_type│ ENUM         │ user, role, etc.     │
│ entity_id  │ VARCHAR(255) │ User/role UUID       │
│ granted_at │ TIMESTAMP    │ When granted         │
│ granted_by │ UUID         │ Admin who granted    │
│ created_at │ TIMESTAMP    │ Record creation      │
│ updated_at │ TIMESTAMP    │ Last update          │
└────────────┴──────────────┴──────────────────────┘

Indexes:
- (screen_id, entity_type, entity_id)
- (entity_id, entity_type)
- (screen_id)
- (permission_name)
```

### folder_permissions Table
```
┌───────────────────────────────────────────────────┐
│ folder_permissions                                │
├────────────┬──────────────┬───────────────────────┤
│ id         │ UUID PK      │ Primary Key           │
│ folder_id  │ UUID FK      │ References cabinets   │
│ permission │ ENUM         │ read, write           │
│ entity_type│ ENUM         │ user, role, etc.      │
│ entity_id  │ VARCHAR(255) │ User/role UUID        │
│ is_inherit │ BOOLEAN      │ From parent folder?   │
│ granted_at │ TIMESTAMP    │ When granted          │
│ granted_by │ UUID         │ Admin who granted     │
│ created_at │ TIMESTAMP    │ Record creation       │
│ updated_at │ TIMESTAMP    │ Last update           │
└────────────┴──────────────┴───────────────────────┘

Indexes:
- (folder_id, entity_type, entity_id)
- (entity_id, entity_type)
- (folder_id)
- (is_inherited)

Foreign Key:
- folder_id → cabinet_folders.id (CASCADE DELETE)
```

## 🏗️ Architecture Features

### Caching Strategy
```
Request for permission
    ↓
Check in-memory cache
    ├─ Hit and valid? → Return cached result
    └─ Miss or expired? → Query database
                             ↓
                          Resolve with priority
                             ↓
                          Cache with timestamp
                             ↓
                          Return result
```

**Cache Configuration**:
- **TTL**: 5 minutes (900,000 ms)
- **Storage**: JavaScript Map (process memory)
- **Key Format**: `{userId}:{screenId}:{permissionName}`
- **Invalidation**: Manual on permission changes, automatic on expiration

### Permission Inheritance (Folders Only)
```
Parent Folder (READ)
    ├── Child Folder A
    │   ├── READ (inherited)
    │   └── Can override
    └── Child Folder B
        ├── READ (inherited)
        └── Can remove and grant WRITE explicitly
```

**Features**:
- Auto-inheritance when creating child folders
- Can override with explicit permissions
- Cascade revocation available
- Tracked via `isInherited` flag

### Error Handling
```
├── 401 Unauthorized → Authentication required
├── 403 Forbidden → Authorization failed (not admin, etc.)
├── 400 Bad Request → Invalid input, validation error
├── 404 Not Found → Resource doesn't exist
└── 500 Server Error → Database or server error
```

## 📊 Default Permissions After Seeding

### Admin User Type
```
Screens: cabinet, users, settings, permissions, workflows
Permissions: view, create, edit, delete, approve, manage
```

### Internal User Type
```
Screens: cabinet, workflows
Permissions: view, create, edit
Folders: /public (write access)
```

### Partner User Type
```
Screens: cabinet, workflows
Permissions: view
Folders: /public (read), own partner folder (read)
```

### End User Type
```
Screens: cabinet, workflows
Permissions: view
Folders: /public (read), own user folder (read)
```

## 🔄 Integration Points

### With Existing Systems
- **Auth Middleware**: Uses `authenticate` for JWT validation
- **User Model**: References User.id and User.userType
- **Role Model**: Supports role-based permission assignment
- **Partner Model**: Supports partner-level permissions
- **Cabinet Folder Model**: Hierarchical permission inheritance
- **Services Pattern**: Follows existing service architecture
- **Controllers Pattern**: Matches existing controller structure
- **Routes Pattern**: Integrated into main router

### With Database
- Uses AppDataSource for TypeORM queries
- Auto-discovery via models directory glob
- Migration framework for schema updates
- Foreign keys for referential integrity

## 📝 TypeScript Types

```typescript
// Permission Names
enum ScreenPermissionName { VIEW, CREATE, EDIT, DELETE, APPROVE, MANAGE }
enum FolderPermissionName { READ, WRITE }

// Entity Types
enum PermissionEntityType { USER, ROLE, PARTNER, USER_TYPE }

// Resolution Result
interface PermissionResolution {
  granted: boolean
  reason: string
  priority: number
}

// Entities
interface ScreenPermission { id, screenId, permissionName, entityType, entityId, ... }
interface FolderPermission { id, folderId, permissionName, entityType, entityId, isInherited, ... }
```

## ✅ Completeness Checklist

- [x] ScreenPermission entity with proper indexes
- [x] FolderPermission entity with inheritance support
- [x] PermissionResolutionService with priority resolution
- [x] PermissionResolutionService with caching
- [x] ScreenPermissionService with full CRUD
- [x] FolderPermissionService with inheritance methods
- [x] PermissionController with all endpoints
- [x] permissionRoutes with route definitions
- [x] Migration for creating tables and indexes
- [x] Seed data for default permissions
- [x] Updated authorize.ts middleware
- [x] Server.ts integration
- [x] Seeds index.ts integration
- [x] Admin-only access controls
- [x] Error handling and validation
- [x] Cache invalidation
- [x] Audit tracking (grantedBy, timestamps)
- [x] TypeScript type definitions
- [x] Foreign key relationships
- [x] Database indexes for performance

## 🧪 Testing Recommendations

1. **Permission Resolution**
   - Test priority ordering (user > role > partner > user_type)
   - Verify cache hit/miss behavior
   - Check inheritance from parents

2. **CRUD Operations**
   - Assign permissions to different entity types
   - Revoke individual and bulk permissions
   - Test cascade operations on folders

3. **Authorization**
   - Admin-only endpoints
   - User permission checks
   - Role-based access

4. **Edge Cases**
   - Duplicate permission assignment
   - Non-existent folder references
   - Cache expiration and refresh
   - Concurrent permission updates

5. **Performance**
   - Cache efficiency
   - Query performance with indexes
   - Bulk operations

## 🚦 Deployment Checklist

- [ ] Run migrations: `npm run migrate`
- [ ] Run seeds: `npm run seed`
- [ ] Verify database schema
- [ ] Test API endpoints
- [ ] Clear cache after deployment
- [ ] Monitor permission resolution performance
- [ ] Verify admin can access permission endpoints
- [ ] Check cascade delete behavior

## 📚 Documentation Files

- **PHASE7_PERMISSION_MANAGEMENT.md** - This file (Backend Implementation)
- **Frontend Documentation** - See frontend Phase 7 docs for UI components
- **API Documentation** - Use examples above and responses from endpoints

---

**Status**: ✅ Complete and Ready for Testing
**Implementation Date**: Phase 7
**Backend Framework**: Express.js + TypeORM
**Database**: PostgreSQL
**Language**: TypeScript
