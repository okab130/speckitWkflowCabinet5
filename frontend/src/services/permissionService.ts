/**
 * Permission Service
 * Handles all permission-related API calls
 */

import api from './api';
import {
  ScreenPermission,
  FolderPermission,
  PermissionLevel,
  EntityType,
  UserPermissions,
  ScreenPermissionAssignmentResponse,
  FolderPermissionAssignmentResponse,
  PermissionDeletionResponse,
} from '../types/permission';

/**
 * Assign screen permission to an entity (user/role/partner/user_type)
 */
export const assignScreenPermission = async (
  screenId: string,
  entityType: EntityType,
  entityId: string,
  level: PermissionLevel
): Promise<ScreenPermissionAssignmentResponse> => {
  try {
    const response = await api.post<ScreenPermissionAssignmentResponse>(
      `/permissions/screens/${screenId}/assign`,
      {
        entityType,
        entityId,
        level,
      }
    );
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to assign screen permission:', error);
    throw error;
  }
};

/**
 * Assign folder permission to an entity (user/role/partner/user_type)
 */
export const assignFolderPermission = async (
  folderId: string,
  entityType: EntityType,
  entityId: string,
  level: PermissionLevel
): Promise<FolderPermissionAssignmentResponse> => {
  try {
    const response = await api.post<FolderPermissionAssignmentResponse>(
      `/permissions/folders/${folderId}/assign`,
      {
        entityType,
        entityId,
        level,
      }
    );
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to assign folder permission:', error);
    throw error;
  }
};

/**
 * Get all permissions for a specific user
 */
export const getUserPermissions = async (userId: string): Promise<UserPermissions> => {
  try {
    const response = await api.get<UserPermissions>(`/permissions/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to get user permissions:', error);
    throw error;
  }
};

/**
 * Get all screen permissions for a specific screen
 */
export const getScreenPermissions = async (screenId: string): Promise<ScreenPermission[]> => {
  try {
    const response = await api.get<ScreenPermission[]>(`/permissions/screens/${screenId}`);
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to get screen permissions:', error);
    throw error;
  }
};

/**
 * Get all folder permissions for a specific folder
 */
export const getFolderPermissions = async (folderId: string): Promise<FolderPermission[]> => {
  try {
    const response = await api.get<FolderPermission[]>(`/permissions/folders/${folderId}`);
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to get folder permissions:', error);
    throw error;
  }
};

/**
 * Delete a specific permission by ID
 */
export const deletePermission = async (
  permissionId: string,
  permissionType: 'screen' | 'folder'
): Promise<PermissionDeletionResponse> => {
  try {
    const response = await api.delete<PermissionDeletionResponse>(
      `/permissions/${permissionType}/${permissionId}`
    );
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to delete permission:', error);
    throw error;
  }
};

/**
 * Update a permission's level
 */
export const updatePermissionLevel = async (
  permissionId: string,
  permissionType: 'screen' | 'folder',
  level: PermissionLevel
): Promise<ScreenPermissionAssignmentResponse | FolderPermissionAssignmentResponse> => {
  try {
    const response = await api.patch<
      ScreenPermissionAssignmentResponse | FolderPermissionAssignmentResponse
    >(`/permissions/${permissionType}/${permissionId}`, {
      level,
    });
    return response.data;
  } catch (error) {
    console.error('[PermissionService] Failed to update permission level:', error);
    throw error;
  }
};
