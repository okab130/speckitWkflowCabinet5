import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { ScreenPermissionService } from '../services/ScreenPermissionService';
import { FolderPermissionService } from '../services/FolderPermissionService';
import { PermissionResolutionService } from '../services/PermissionResolutionService';
import { ScreenPermissionName, PermissionEntityType } from '../models/ScreenPermission';
import { FolderPermissionName, FolderPermissionEntityType } from '../models/FolderPermission';

const screenPermissionService = new ScreenPermissionService();
const folderPermissionService = new FolderPermissionService();
const permissionResolutionService = new PermissionResolutionService();

/**
 * POST /api/permissions/screen
 * Assign screen permission to an entity
 * Admin only
 */
const assignScreenPermission = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // Validate admin
    if (!req.user || !req.user.isAdmin) {
      res.status(403).json({
        error: 'Access denied',
        message: 'Only admins can assign permissions',
      });
      return;
    }

    const { screenId, permissionName, entityType, entityId } = req.body;

    // Validate required fields
    if (!screenId || !permissionName || !entityType || !entityId) {
      res.status(400).json({
        error: 'Validation error',
        message: 'screenId, permissionName, entityType, and entityId are required',
      });
      return;
    }

    // Validate enums
    if (!Object.values(ScreenPermissionName).includes(permissionName)) {
      res.status(400).json({
        error: 'Validation error',
        message: `Invalid permissionName. Must be one of: ${Object.values(ScreenPermissionName).join(', ')}`,
      });
      return;
    }

    if (!Object.values(PermissionEntityType).includes(entityType)) {
      res.status(400).json({
        error: 'Validation error',
        message: `Invalid entityType. Must be one of: ${Object.values(PermissionEntityType).join(', ')}`,
      });
      return;
    }

    try {
      const permission = await screenPermissionService.assignScreenPermission(
        screenId,
        permissionName,
        entityType,
        entityId,
        req.user.id
      );

      // Invalidate cache
      permissionResolutionService.clearCache();

      res.status(201).json({
        data: permission,
        message: 'Screen permission assigned successfully',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to assign screen permission';
      console.error('[PermissionController] Error assigning screen permission:', error);
      res.status(400).json({
        error: 'Assign permission failed',
        message,
      });
    }
  }
);

/**
 * POST /api/permissions/folder
 * Assign folder permission to an entity
 * Admin only
 */
const assignFolderPermission = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // Validate admin
    if (!req.user || !req.user.isAdmin) {
      res.status(403).json({
        error: 'Access denied',
        message: 'Only admins can assign permissions',
      });
      return;
    }

    const { folderId, permissionName, entityType, entityId } = req.body;

    // Validate required fields
    if (!folderId || !permissionName || !entityType || !entityId) {
      res.status(400).json({
        error: 'Validation error',
        message: 'folderId, permissionName, entityType, and entityId are required',
      });
      return;
    }

    // Validate enums
    if (!Object.values(FolderPermissionName).includes(permissionName)) {
      res.status(400).json({
        error: 'Validation error',
        message: `Invalid permissionName. Must be one of: ${Object.values(FolderPermissionName).join(', ')}`,
      });
      return;
    }

    if (!Object.values(FolderPermissionEntityType).includes(entityType)) {
      res.status(400).json({
        error: 'Validation error',
        message: `Invalid entityType. Must be one of: ${Object.values(FolderPermissionEntityType).join(', ')}`,
      });
      return;
    }

    try {
      const permission = await folderPermissionService.assignFolderPermission(
        folderId,
        permissionName,
        entityType,
        entityId,
        req.user.id
      );

      // Invalidate cache
      permissionResolutionService.clearCache();

      res.status(201).json({
        data: permission,
        message: 'Folder permission assigned successfully',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to assign folder permission';
      console.error('[PermissionController] Error assigning folder permission:', error);
      res.status(400).json({
        error: 'Assign permission failed',
        message,
      });
    }
  }
);

/**
 * GET /api/permissions/user/:userId
 * Get all permissions for a user
 */
const getUserPermissions = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // Validate authentication
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const { userId } = req.params;

    // Users can only view their own permissions unless they are admin
    if (userId !== req.user.id && !req.user.isAdmin) {
      res.status(403).json({
        error: 'Access denied',
        message: 'You can only view your own permissions',
      });
      return;
    }

    try {
      // Get screen permissions
      const screenPermissions = await screenPermissionService.getUserScreens(userId);

      // Get folder permissions
      const folderPermissions = await folderPermissionService.getUserFolders(userId);

      res.json({
        data: {
          userId,
          screens: screenPermissions,
          folders: folderPermissions,
        },
      });
    } catch (error) {
      console.error('[PermissionController] Error getting user permissions:', error);
      res.status(500).json({
        error: 'Failed to get permissions',
        message: 'An error occurred while retrieving permissions',
      });
    }
  }
);

/**
 * DELETE /api/permissions/:permissionId
 * Revoke a permission
 * Admin only
 */
const revokePermission = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // Validate admin
    if (!req.user || !req.user.isAdmin) {
      res.status(403).json({
        error: 'Access denied',
        message: 'Only admins can revoke permissions',
      });
      return;
    }

    const { permissionId } = req.params;
    const { type } = req.query; // 'screen' or 'folder'

    if (!type || (type !== 'screen' && type !== 'folder')) {
      res.status(400).json({
        error: 'Validation error',
        message: 'Type query parameter must be "screen" or "folder"',
      });
      return;
    }

    try {
      if (type === 'screen') {
        await screenPermissionService.revokeScreenPermission(permissionId);
      } else {
        await folderPermissionService.revokeFolderPermission(permissionId);
      }

      // Invalidate cache
      permissionResolutionService.clearCache();

      res.json({
        message: 'Permission revoked successfully',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to revoke permission';
      console.error('[PermissionController] Error revoking permission:', error);
      res.status(400).json({
        error: 'Revoke permission failed',
        message,
      });
    }
  }
);

/**
 * GET /api/permissions/check/screen
 * Check if user has screen permission
 */
const checkScreenPermission = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // Validate authentication
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const { screenId, permissionName } = req.query;

    if (!screenId || !permissionName) {
      res.status(400).json({
        error: 'Validation error',
        message: 'screenId and permissionName are required',
      });
      return;
    }

    try {
      const resolution = await permissionResolutionService.resolveScreenPermission(
        req.user.id,
        screenId as string,
        permissionName as ScreenPermissionName
      );

      res.json({
        data: {
          userId: req.user.id,
          screenId,
          permissionName,
          granted: resolution.granted,
          reason: resolution.reason,
          priority: resolution.priority,
        },
      });
    } catch (error) {
      console.error('[PermissionController] Error checking screen permission:', error);
      res.status(500).json({
        error: 'Permission check failed',
        message: 'An error occurred while checking permission',
      });
    }
  }
);

/**
 * GET /api/permissions/check/folder
 * Check if user has folder permission
 */
const checkFolderPermission = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    // Validate authentication
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const { folderId, permissionName } = req.query;

    if (!folderId || !permissionName) {
      res.status(400).json({
        error: 'Validation error',
        message: 'folderId and permissionName are required',
      });
      return;
    }

    try {
      const resolution = await permissionResolutionService.resolveFolderPermission(
        req.user.id,
        folderId as string,
        permissionName as FolderPermissionName
      );

      res.json({
        data: {
          userId: req.user.id,
          folderId,
          permissionName,
          granted: resolution.granted,
          reason: resolution.reason,
          priority: resolution.priority,
        },
      });
    } catch (error) {
      console.error('[PermissionController] Error checking folder permission:', error);
      res.status(500).json({
        error: 'Permission check failed',
        message: 'An error occurred while checking permission',
      });
    }
  }
);

// Export controller
export const PermissionController = {
  assignScreenPermission,
  assignFolderPermission,
  getUserPermissions,
  revokePermission,
  checkScreenPermission,
  checkFolderPermission,
};
