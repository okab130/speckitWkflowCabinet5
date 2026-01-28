/**
 * Shared Enums Module
 * Centralized definition of all enum types used across the application
 */

// ========================================
// User Enums
// ========================================

export enum UserType {
  ADMIN = 'admin',
  INTERNAL = 'internal',
  PARTNER = 'partner',
  ENDUSER = 'enduser',
}

// ========================================
// Application & Workflow Enums
// ========================================

export enum ApplicationType {
  WORK = 'work',
  CONSTRUCTION = 'construction',
}

export enum ApplicationStatus {
  SUBMITTED = 'submitted',
  RECEPTION_DONE = 'reception_done',
  APPROVED = 'approved',
  WORK_STARTED = 'work_started',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum WorkflowAction {
  APPROVE = 'approve',
  REJECT = 'reject',
  DONE = 'done',
  CANCEL = 'cancel',
}

// ========================================
// Request Status Enums
// ========================================

export enum RegistrationRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum ChangeRequestStatusEnum {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

// ========================================
// Folder Permission Enums
// ========================================

export enum FolderType {
  PUBLIC = 'public',
  PARTNER = 'partner',
  ENDUSER = 'enduser',
  CUSTOM = 'custom',
}

export enum FolderPermissionName {
  READ = 'read',
  WRITE = 'write',
}

export enum FolderPermissionEntityType {
  USER = 'user',
  ROLE = 'role',
  PARTNER = 'partner',
  USER_TYPE = 'user_type',
}

// ========================================
// Screen Permission Enums
// ========================================

export enum ScreenPermissionName {
  VIEW = 'view',
  CREATE = 'create',
  EDIT = 'edit',
  DELETE = 'delete',
  APPROVE = 'approve',
  MANAGE = 'manage',
}

export enum PermissionEntityType {
  USER = 'user',
  ROLE = 'role',
  PARTNER = 'partner',
  USER_TYPE = 'user_type',
}

// ========================================
// Partner Change Request Enums
// ========================================

export enum PartnerChangeType {
  INFO_UPDATE = 'info_update',
  CONTACT_ADD = 'contact_add',
  CONTACT_UPDATE = 'contact_update',
  CONTACT_DELETE = 'contact_delete',
}
