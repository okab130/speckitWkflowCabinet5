import { Router } from 'express';
import { PermissionController } from '../controllers/PermissionController';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/authorize';

const router = Router();

/**
 * POST /api/permissions/screen
 * Assign screen permission
 * Admin only
 */
router.post('/screen', authenticate, requireAdmin, PermissionController.assignScreenPermission);

/**
 * POST /api/permissions/folder
 * Assign folder permission
 * Admin only
 */
router.post('/folder', authenticate, requireAdmin, PermissionController.assignFolderPermission);

/**
 * GET /api/permissions/user/:userId
 * Get all permissions for a user
 * Admin or self
 */
router.get('/user/:userId', authenticate, PermissionController.getUserPermissions);

/**
 * GET /api/permissions/check/screen
 * Check if user has screen permission
 * Query params: screenId, permissionName
 * Authenticated users only
 */
router.get('/check/screen', authenticate, PermissionController.checkScreenPermission);

/**
 * GET /api/permissions/check/folder
 * Check if user has folder permission
 * Query params: folderId, permissionName
 * Authenticated users only
 */
router.get('/check/folder', authenticate, PermissionController.checkFolderPermission);

/**
 * DELETE /api/permissions/:permissionId
 * Revoke permission
 * Query param: type ('screen' or 'folder')
 * Admin only
 */
router.delete('/:permissionId', authenticate, requireAdmin, PermissionController.revokePermission);

export default router;
