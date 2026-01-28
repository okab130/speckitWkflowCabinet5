# Phase 7 - Permission Management Frontend Implementation

## Overview
This document describes the Phase 7 frontend implementation for permission management in the Approval Workflow Cabinet system.

## Files Created

### 1. Types (`frontend/src/types/permission.ts`)
Contains all TypeScript interfaces and enums for permission management:

**Enums:**
- `PermissionLevel`: READ, WRITE, ADMIN
- `EntityType`: USER, ROLE, PARTNER, USER_TYPE

**Interfaces:**
- `ScreenPermission`: Screen/feature access permissions
- `FolderPermission`: Folder access permissions with inheritance support
- `Role`: Role definition with screen and folder permissions
- `UserRole`: User-to-role assignments
- `UserPermissions`: Complete permission set for a user (direct, inherited, effective)
- `PermissionAssignmentRequest`: Request payload for permission assignment
- `ScreenPermissionAssignmentResponse`: API response for screen permission operations
- `FolderPermissionAssignmentResponse`: API response for folder permission operations

**Utilities:**
- `hasMinimumPermission()`: Check if user has at least required permission level
- `getPermissionLevelLabel()`: Get Japanese label for permission level
- `getEntityTypeLabel()`: Get Japanese label for entity type

### 2. API Service (`frontend/src/services/permissionService.ts`)
Provides all permission-related API calls:

```typescript
// Screen Permissions
assignScreenPermission(screenId, entityType, entityId, level)
getScreenPermissions(screenId)
updatePermissionLevel(permissionId, 'screen', level)

// Folder Permissions
assignFolderPermission(folderId, entityType, entityId, level)
getFolderPermissions(folderId)

// User Permissions
getUserPermissions(userId)

// General
deletePermission(permissionId, type)
```

### 3. Components

#### 3.1 PermissionAssignmentModal (`frontend/src/components/PermissionAssignmentModal.tsx`)
Modal dialog for assigning permissions to entities.

**Features:**
- Select entity type (user, role, partner, user_type)
- Select permission level (READ, WRITE, ADMIN)
- Display existing permissions with color coding
- Delete existing permissions
- Responsive design with Ant Design

**Usage:**
```tsx
<PermissionAssignmentModal
  visible={true}
  title="Assign Screen Permission"
  permissionType="screen"
  resourceId="screen-1"
  resourceName="Dashboard"
  existingPermissions={permissions}
  onClose={() => setVisible(false)}
  onSuccess={() => reloadData()}
/>
```

#### 3.2 UserPermissionViewer (`frontend/src/components/UserPermissionViewer.tsx`)
Displays comprehensive permission information for a user.

**Features:**
- Tab-based interface (Screen permissions, Folder permissions)
- Shows direct permissions
- Shows role-inherited permissions
- Shows effective (resolved) permissions
- Color-coded permission levels
- Statistics cards for permission counts

**Usage:**
```tsx
<UserPermissionViewer
  userId="user-123"
  userName="John Doe"
/>
```

#### 3.3 withPermission HOC (`frontend/src/components/withPermission.tsx`)
Higher-Order Component and utilities for permission-based conditional rendering.

**Exports:**
- `usePermission()`: Hook to check screen permission
- `useFolderPermission()`: Hook to check folder permission
- `usePermissions()`: Hook to check multiple permissions
- `PermissionGuard`: Component for conditional rendering
- `withPermission()`: HOC wrapper for components

**Usage - Hook:**
```tsx
const hasPermission = usePermission('screen-1', PermissionLevel.WRITE);
if (!hasPermission) return <Unauthorized />;
```

**Usage - Guard Component:**
```tsx
<PermissionGuard 
  screenId="screen-1" 
  requiredLevel={PermissionLevel.WRITE}
>
  <ProtectedComponent />
</PermissionGuard>
```

**Usage - HOC:**
```tsx
const ProtectedScreen = withPermission(MyComponent, {
  screenId: 'screen-1',
  requiredLevel: PermissionLevel.WRITE
});
```

### 4. Pages

#### 4.1 RoleManagementPage (`frontend/src/pages/admin/RoleManagementPage.tsx`)
Admin page for managing roles and their permissions.

**Features:**
- Create, edit, and delete roles
- Assign screen permissions to roles
- View role statistics
- User-friendly interface with modals
- Status indicators (Active/Inactive)
- Permission count display

**Routes:** `/admin/roles`

**Permissions:** Admin/Internal users only

**Mock Data:**
- Sample roles with screen permissions
- Pre-configured permissions for demo

#### 4.2 FolderPermissionPage (`frontend/src/pages/admin/FolderPermissionPage.tsx`)
Admin page for managing folder permissions with tree view.

**Features:**
- Folder tree navigation
- Permission assignment per folder
- View inherited permissions
- Delete permissions
- Support for multiple entity types
- Expandable/collapsible folder structure

**Routes:** `/admin/folder-permissions`

**Permissions:** Admin/Internal users only

**Mock Data:**
- Hierarchical folder structure
- Sample folder permissions with inheritance

#### 4.3 AdminDashboardPage (`frontend/src/pages/admin/AdminDashboardPage.tsx`)
Central admin dashboard with navigation to all admin features.

**Features:**
- Quick statistics (pending approvals, active users, roles, folders)
- Navigation cards to different admin sections
- Status indicators with icons
- Responsive grid layout

**Routes:** `/admin/dashboard` (default for `/admin`)

**Sections:**
- User Registration Management
- Role Management
- Folder Permissions
- Screen Permissions

### 5. Pages Updates

#### 5.1 App.tsx
Updated routing configuration:

```typescript
// New Routes
<Route path="admin" element={<Navigate to="/admin/dashboard" replace />} />
<Route path="admin/dashboard" element={<AdminDashboardPage />} />
<Route path="admin/registrations" element={<PendingRegistrationsPage />} />
<Route path="admin/roles" element={<RoleManagementPage />} />
<Route path="admin/folder-permissions" element={<FolderPermissionPage />} />
```

#### 5.2 Layout.tsx
Enhanced navigation menu:

**Changes:**
- Added submenu for admin section
- Each admin function has its own menu item
- Better menu organization
- Updated selected key detection for nested routes
- Permission-aware menu display

**Admin Submenu Items:**
- Management Dashboard
- User Registration Applications
- Role Management
- Folder Permissions

#### 5.3 FileBrowserPage.tsx
Integrated permission checks:

**Permission Checks:**
- Check READ permission before displaying folder contents
- Check WRITE permission before allowing uploads
- Display permission error messages with clear UI
- Graceful handling of no-permission scenarios

**Updates:**
- Import permission hooks
- Check folder read permissions
- Check folder write permissions for upload button
- Show permission denied alert when needed

## Permission System Architecture

### Permission Hierarchy
1. **Direct Permissions**: Assigned directly to user/role/partner/user_type
2. **Role-Inherited Permissions**: Inherited from user's assigned roles
3. **Effective Permissions**: Final resolved permissions (highest level wins)

### Permission Levels
1. **READ** (1): View-only access
2. **WRITE** (2): View and modify access
3. **ADMIN** (3): Full control including deletion

### Resolution Strategy
- When multiple permission sources exist, highest level wins
- Direct permissions take precedence over inherited permissions
- If both WRITE and READ exist, WRITE is effective

## Integration Points

### Backend API Endpoints Expected

```
POST   /api/permissions/screens/:screenId/assign
POST   /api/permissions/folders/:folderId/assign
GET    /api/permissions/screens/:screenId
GET    /api/permissions/folders/:folderId
GET    /api/permissions/users/:userId
DELETE /api/permissions/:type/:permissionId
PATCH  /api/permissions/:type/:permissionId
```

### Store Integration

Permission data should be stored in a Zustand store for:
- User permissions cache
- Permission refresh management
- Real-time permission updates

## Usage Examples

### Example 1: Protecting a Component
```tsx
import { withPermission } from '../components/withPermission';
import { PermissionLevel } from '../types/permission';

const AdminPanel = () => <div>Admin content</div>;

export default withPermission(AdminPanel, {
  screenId: 'admin-panel',
  requiredLevel: PermissionLevel.ADMIN
});
```

### Example 2: Conditional Rendering
```tsx
import { PermissionGuard } from '../components/withPermission';

function MyPage() {
  return (
    <PermissionGuard 
      screenId="edit-files" 
      requiredLevel={PermissionLevel.WRITE}
      fallback={<CustomUnauthorized />}
    >
      <EditFileForm />
    </PermissionGuard>
  );
}
```

### Example 3: Permission Hooks
```tsx
import { usePermission, useFolderPermission } from '../components/withPermission';

function UploadButton() {
  const canUpload = usePermission('file-upload', PermissionLevel.WRITE);
  const canUploadToFolder = useFolderPermission('folder-1', PermissionLevel.WRITE);
  
  return (
    <button disabled={!canUpload || !canUploadToFolder}>
      Upload File
    </button>
  );
}
```

### Example 4: User Permission Viewer
```tsx
import UserPermissionViewer from '../components/UserPermissionViewer';

function UserDetailsPage() {
  return (
    <UserPermissionViewer 
      userId="user-123"
      userName="John Doe"
    />
  );
}
```

## Testing Checklist

- [ ] Create/edit/delete roles successfully
- [ ] Assign permissions to roles
- [ ] View user permissions
- [ ] Folder permission inheritance works
- [ ] Permission-based component rendering
- [ ] Delete permissions with confirmation
- [ ] Permission error messages display correctly
- [ ] Admin menu shows only for admin/internal users
- [ ] File operations respect folder permissions
- [ ] Permission level hierarchy works correctly

## Future Enhancements

1. **Permission Templates**: Pre-defined permission sets
2. **Bulk Permission Assignment**: Assign to multiple entities at once
3. **Permission History/Audit**: Track permission changes
4. **Dynamic Permission Loading**: Load from backend instead of mock data
5. **Permission Inheritance Visualization**: Show inheritance chain graphically
6. **Export/Import Permissions**: Backup and restore permission configurations
7. **Permission Conflicts Detection**: Warn about conflicting permissions
8. **Time-based Permissions**: Permissions valid for specific date ranges

## Notes

- Current implementation uses mock data for demo purposes
- Replace mock data with actual API calls when backend is ready
- Permission checks are currently permissive (return true for all authenticated users)
- Implement proper backend validation for all permission operations
- Store should be updated to cache permission data for performance

## Dependencies

- React 18+
- Ant Design 5+
- React Router v6
- TypeScript 4.9+
- Zustand (for state management)

## Related Files

- `/backend/src/modules/permissions/...` (Backend implementation)
- `/frontend/src/stores/authStore.ts` (Authentication store)
- `/frontend/src/types/user.ts` (User types)
- `/frontend/src/types/cabinet.ts` (Cabinet types)
