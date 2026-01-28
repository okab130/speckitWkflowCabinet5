import { Request, Response, NextFunction } from 'express';
import { UserType } from '../models/User';
import { ScreenPermissionName } from '../models/ScreenPermission';
import { FolderPermissionName } from '../models/FolderPermission';
import { PermissionResolutionService } from '../services/PermissionResolutionService';

const permissionResolutionService = new PermissionResolutionService();

/**
 * Authorization middleware - check user type
 * @param allowedTypes Array of user types allowed to access the route
 */
export const authorize = (...allowedTypes: UserType[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        res.status(401).json({
          error: 'Authentication required',
          message: 'You must be logged in to access this resource',
        });
        return;
      }

      // Check if user type is allowed
      if (!allowedTypes.includes(req.user.userType as UserType)) {
        res.status(403).json({
          error: 'Authorization failed',
          message: 'You do not have permission to access this resource',
          requiredTypes: allowedTypes,
          yourType: req.user.userType,
        });
        return;
      }

      next();
    } catch (error) {
      console.error('[Authorize Middleware] Error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Authorization check failed',
      });
    }
  };
};

/**
 * Check if user has specific permission
 * @param permission Permission to check
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: 'Authentication required',
        });
        return;
      }

      // Check cached permissions in JWT payload
      const userPermissions = req.user.permissions || [];

      if (!userPermissions.includes(permission)) {
        res.status(403).json({
          error: 'Permission denied',
          message: `You do not have the required permission: ${permission}`,
        });
        return;
      }

      next();
    } catch (error) {
      console.error('[Require Permission Middleware] Error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Permission check failed',
      });
    }
  };
};

/**
 * Check if user has screen permission using PermissionResolutionService
 * @param screenId Screen identifier
 * @param permissionName Permission name to check
 */
export const requireScreenPermission = (
  screenId: string,
  permissionName: ScreenPermissionName
) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: 'Authentication required',
        });
        return;
      }

      const resolution = await permissionResolutionService.resolveScreenPermission(
        req.user.id,
        screenId,
        permissionName
      );

      if (!resolution.granted) {
        res.status(403).json({
          error: 'Permission denied',
          message: `You do not have ${permissionName} permission on screen ${screenId}`,
          reason: resolution.reason,
        });
        return;
      }

      next();
    } catch (error) {
      console.error('[Require Screen Permission Middleware] Error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Permission check failed',
      });
    }
  };
};

/**
 * Check if user has folder permission using PermissionResolutionService
 * @param folderId Folder identifier
 * @param permissionName Permission name to check
 */
export const requireFolderPermission = (
  folderId: string,
  permissionName: FolderPermissionName
) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          error: 'Authentication required',
        });
        return;
      }

      const resolution = await permissionResolutionService.resolveFolderPermission(
        req.user.id,
        folderId,
        permissionName
      );

      if (!resolution.granted) {
        res.status(403).json({
          error: 'Permission denied',
          message: `You do not have ${permissionName} permission on folder ${folderId}`,
          reason: resolution.reason,
        });
        return;
      }

      next();
    } catch (error) {
      console.error('[Require Folder Permission Middleware] Error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Permission check failed',
      });
    }
  };
};

/**
 * Require admin user type
 */
export const requireAdmin = authorize(UserType.ADMIN);

/**
 * Require internal user (admin or internal)
 */
export const requireInternal = authorize(UserType.ADMIN, UserType.INTERNAL);

/**
 * Require partner user
 */
export const requirePartner = authorize(UserType.PARTNER);

/**
 * Require end user
 */
export const requireEndUser = authorize(UserType.ENDUSER);

/**
 * Require external user (partner or end user)
 */
export const requireExternal = authorize(UserType.PARTNER, UserType.ENDUSER);
