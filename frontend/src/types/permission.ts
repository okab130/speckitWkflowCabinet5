/**
 * Permission Types for Phase 7
 * Defines types for screen and folder permission management
 */

/**
 * Permission Levels
 */
export enum PermissionLevel {
  READ = 'read',
  WRITE = 'write',
  ADMIN = 'admin',
}

/**
 * Entity Types that can have permissions assigned
 */
export enum EntityType {
  USER = 'user',
  ROLE = 'role',
  PARTNER = 'partner',
  USER_TYPE = 'user_type',
}

/**
 * Screen Permission Entity
 * Represents permissions for accessing specific screens/features
 */
export interface ScreenPermission {
  id: string;
  screenId: string;
  screenName: string;
  entityType: EntityType;
  entityId: string;
  entityName?: string;
  level: PermissionLevel;
  createdAt: string;
  updatedAt: string;
}

/**
 * Folder Permission Entity
 * Represents permissions for accessing folders in the cabinet
 */
export interface FolderPermission {
  id: string;
  folderId: string;
  folderPath: string;
  entityType: EntityType;
  entityId: string;
  entityName?: string;
  level: PermissionLevel;
  inherited: boolean;
  inheritedFrom?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Role Entity for Role Management
 */
export interface Role {
  id: string;
  name: string;
  description?: string;
  userCount: number;
  screenPermissions: ScreenPermission[];
  folderPermissions: FolderPermission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * User Role Assignment
 */
export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  roleName?: string;
  assignedAt: string;
}

/**
 * User Permissions Aggregation
 * Contains all permissions for a user including direct and inherited permissions
 */
export interface UserPermissions {
  userId: string;
  directPermissions: ScreenPermission[];
  rolePermissions: ScreenPermission[];
  folderPermissions: FolderPermission[];
  effectivePermissions: ScreenPermission[];
}

/**
 * Permission Assignment Request
 */
export interface PermissionAssignmentRequest {
  entityType: EntityType;
  entityId: string;
  level: PermissionLevel;
}

/**
 * Screen Permission Assignment Response
 */
export interface ScreenPermissionAssignmentResponse {
  success: boolean;
  message: string;
  permission?: ScreenPermission;
}

/**
 * Folder Permission Assignment Response
 */
export interface FolderPermissionAssignmentResponse {
  success: boolean;
  message: string;
  permission?: FolderPermission;
}

/**
 * Permission Deletion Response
 */
export interface PermissionDeletionResponse {
  success: boolean;
  message: string;
}

/**
 * Type guard for permission level
 */
export const hasMinimumPermission = (
  userLevel: PermissionLevel | undefined,
  requiredLevel: PermissionLevel
): boolean => {
  if (!userLevel) return false;

  const levelHierarchy: Record<PermissionLevel, number> = {
    [PermissionLevel.READ]: 1,
    [PermissionLevel.WRITE]: 2,
    [PermissionLevel.ADMIN]: 3,
  };

  return levelHierarchy[userLevel] >= levelHierarchy[requiredLevel];
};

/**
 * Get permission level label
 */
export const getPermissionLevelLabel = (level: PermissionLevel): string => {
  const labels: Record<PermissionLevel, string> = {
    [PermissionLevel.READ]: '読み取り',
    [PermissionLevel.WRITE]: '読み書き',
    [PermissionLevel.ADMIN]: '管理者',
  };
  return labels[level];
};

/**
 * Get entity type label
 */
export const getEntityTypeLabel = (type: EntityType): string => {
  const labels: Record<EntityType, string> = {
    [EntityType.USER]: 'ユーザー',
    [EntityType.ROLE]: 'ロール',
    [EntityType.PARTNER]: 'パートナー',
    [EntityType.USER_TYPE]: 'ユーザータイプ',
  };
  return labels[type];
};
