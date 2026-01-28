import { AppDataSource } from '../config/database';
import { ScreenPermission, ScreenPermissionName, PermissionEntityType } from '../models/ScreenPermission';
import { FolderPermission, FolderPermissionName, FolderPermissionEntityType } from '../models/FolderPermission';
import { User } from '../models/User';
import { RoleMember } from '../models/RoleMember';
import { Role } from '../models/Role';

/**
 * Permission resolution result
 */
export interface PermissionResolution {
  granted: boolean;
  reason: string; // Why the permission was granted or denied
  priority: number; // 0=user, 1=role, 2=partner, 3=user_type
}

/**
 * PermissionResolutionService
 * Resolves permissions with priority: user > role > partner > user_type
 * Implements in-memory caching for performance
 */
export class PermissionResolutionService {
  private screenPermissionRepository = AppDataSource.getRepository(ScreenPermission);
  private folderPermissionRepository = AppDataSource.getRepository(FolderPermission);
  private userRepository = AppDataSource.getRepository(User);
  private roleMemberRepository = AppDataSource.getRepository(RoleMember);
  // @ts-ignore - roleRepository used for future enhancements
  private roleRepository = AppDataSource.getRepository(Role);

  // In-memory cache: "user_id:screen_id:permission" => boolean
  private screenPermissionCache = new Map<string, boolean>();
  private folderPermissionCache = new Map<string, boolean>();

  // Cache expiration time (5 minutes)
  private cacheExpirationMs = 5 * 60 * 1000;
  private cacheTimestamps = new Map<string, number>();

  /**
   * Clear cache
   */
  clearCache(): void {
    this.screenPermissionCache.clear();
    this.folderPermissionCache.clear();
    this.cacheTimestamps.clear();
  }

  /**
   * Invalidate cache entry
   * Note: Kept for future enhancement
   * @ts-ignore
   */
  // private invalidateCacheEntry(key: string): void {
  //   this.screenPermissionCache.delete(key);
  //   this.folderPermissionCache.delete(key);
  //   this.cacheTimestamps.delete(key);
  // }

  /**
   * Check if cache entry is still valid
   */
  private isCacheValid(key: string): boolean {
    const timestamp = this.cacheTimestamps.get(key);
    if (!timestamp) return false;
    return Date.now() - timestamp < this.cacheExpirationMs;
  }

  /**
   * Resolve screen permission
   * Priority: user > role > partner > user_type
   */
  async resolveScreenPermission(
    userId: string,
    screenId: string,
    permissionName: ScreenPermissionName
  ): Promise<PermissionResolution> {
    const cacheKey = `${userId}:${screenId}:${permissionName}`;

    // Check cache
    if (this.isCacheValid(cacheKey)) {
      const cached = this.screenPermissionCache.get(cacheKey);
      if (cached !== undefined) {
        return {
          granted: cached,
          reason: 'Cached',
          priority: -1,
        };
      }
    }

    try {
      // Get user details
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        const result: PermissionResolution = {
          granted: false,
          reason: 'User not found',
          priority: -1,
        };
        return result;
      }

      // 1. Check user-specific permission (highest priority)
      const userPerm = await this.screenPermissionRepository.findOne({
        where: {
          screenId,
          permissionName,
          entityType: PermissionEntityType.USER,
          entityId: userId,
        },
      });

      if (userPerm) {
        const result: PermissionResolution = {
          granted: true,
          reason: `User-specific permission granted for ${permissionName} on ${screenId}`,
          priority: 0,
        };
        this.screenPermissionCache.set(cacheKey, true);
        this.cacheTimestamps.set(cacheKey, Date.now());
        return result;
      }

      // 2. Check role-based permission
      const roleMembers = await this.roleMemberRepository.find({
        where: { user_email: user.email },
        relations: ['role'],
      });

      const userRoleIds = roleMembers.map((rm) => rm.role_id);

      for (const roleId of userRoleIds) {
        const rolePerm = await this.screenPermissionRepository.findOne({
          where: {
            screenId,
            permissionName,
            entityType: PermissionEntityType.ROLE,
            entityId: roleId,
          },
        });

        if (rolePerm) {
          const result: PermissionResolution = {
            granted: true,
            reason: `Role-based permission granted via role ${roleId}`,
            priority: 1,
          };
          this.screenPermissionCache.set(cacheKey, true);
          this.cacheTimestamps.set(cacheKey, Date.now());
          return result;
        }
      }

      // 3. Check partner-based permission
      if (user.partnerId) {
        const partnerPerm = await this.screenPermissionRepository.findOne({
          where: {
            screenId,
            permissionName,
            entityType: PermissionEntityType.PARTNER,
            entityId: user.partnerId,
          },
        });

        if (partnerPerm) {
          const result: PermissionResolution = {
            granted: true,
            reason: `Partner-based permission granted for partner ${user.partnerId}`,
            priority: 2,
          };
          this.screenPermissionCache.set(cacheKey, true);
          this.cacheTimestamps.set(cacheKey, Date.now());
          return result;
        }
      }

      // 4. Check user type permission (lowest priority)
      const userTypePerm = await this.screenPermissionRepository.findOne({
        where: {
          screenId,
          permissionName,
          entityType: PermissionEntityType.USER_TYPE,
          entityId: user.userType,
        },
      });

      if (userTypePerm) {
        const result: PermissionResolution = {
          granted: true,
          reason: `User-type permission granted for ${user.userType}`,
          priority: 3,
        };
        this.screenPermissionCache.set(cacheKey, true);
        this.cacheTimestamps.set(cacheKey, Date.now());
        return result;
      }

      // No permission found
      const result: PermissionResolution = {
        granted: false,
        reason: `No permission found for user on screen ${screenId}`,
        priority: -1,
      };
      this.screenPermissionCache.set(cacheKey, false);
      this.cacheTimestamps.set(cacheKey, Date.now());
      return result;
    } catch (error) {
      console.error('[PermissionResolutionService] Error resolving screen permission:', error);
      throw error;
    }
  }

  /**
   * Resolve folder permission
   * Priority: user > role > partner > user_type
   * Includes inheritance from parent folders
   */
  async resolveFolderPermission(
    userId: string,
    folderId: string,
    permissionName: FolderPermissionName
  ): Promise<PermissionResolution> {
    const cacheKey = `folder:${userId}:${folderId}:${permissionName}`;

    // Check cache
    if (this.isCacheValid(cacheKey)) {
      const cached = this.folderPermissionCache.get(cacheKey);
      if (cached !== undefined) {
        return {
          granted: cached,
          reason: 'Cached',
          priority: -1,
        };
      }
    }

    try {
      // Get user details
      const user = await this.userRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        const result: PermissionResolution = {
          granted: false,
          reason: 'User not found',
          priority: -1,
        };
        return result;
      }

      // Check direct folder permission first
      const directPerm = await this.checkFolderPermissionDirect(
        userId,
        folderId,
        permissionName,
        user
      );

      if (directPerm && directPerm.granted) {
        this.folderPermissionCache.set(cacheKey, true);
        this.cacheTimestamps.set(cacheKey, Date.now());
        return directPerm;
      }

      // Check inherited permissions from parent folders
      const inheritedPerm = await this.checkFolderPermissionInherited(
        userId,
        folderId,
        permissionName,
        user
      );

      if (inheritedPerm && inheritedPerm.granted) {
        this.folderPermissionCache.set(cacheKey, true);
        this.cacheTimestamps.set(cacheKey, Date.now());
        return inheritedPerm;
      }

      // No permission found
      const result: PermissionResolution = {
        granted: false,
        reason: `No permission found for user on folder ${folderId}`,
        priority: -1,
      };
      this.folderPermissionCache.set(cacheKey, false);
      this.cacheTimestamps.set(cacheKey, Date.now());
      return result;
    } catch (error) {
      console.error('[PermissionResolutionService] Error resolving folder permission:', error);
      throw error;
    }
  }

  /**
   * Check direct folder permission
   */
  private async checkFolderPermissionDirect(
    userId: string,
    folderId: string,
    permissionName: FolderPermissionName,
    user: User
  ): Promise<PermissionResolution | null> {
    // 1. Check user-specific permission
    const userPerm = await this.folderPermissionRepository.findOne({
      where: {
        folderId,
        permissionName,
        entityType: FolderPermissionEntityType.USER,
        entityId: userId,
      },
    });

    if (userPerm) {
      return {
        granted: true,
        reason: `User-specific folder permission granted`,
        priority: 0,
      };
    }

    // 2. Check role-based permission
    const roleMembers = await this.roleMemberRepository.find({
      where: { user_email: user.email },
    });

    for (const roleMember of roleMembers) {
      const rolePerm = await this.folderPermissionRepository.findOne({
        where: {
          folderId,
          permissionName,
          entityType: FolderPermissionEntityType.ROLE,
          entityId: roleMember.role_id,
        },
      });

      if (rolePerm) {
        return {
          granted: true,
          reason: `Role-based folder permission granted`,
          priority: 1,
        };
      }
    }

    // 3. Check partner-based permission
    if (user.partnerId) {
      const partnerPerm = await this.folderPermissionRepository.findOne({
        where: {
          folderId,
          permissionName,
          entityType: FolderPermissionEntityType.PARTNER,
          entityId: user.partnerId,
        },
      });

      if (partnerPerm) {
        return {
          granted: true,
          reason: `Partner-based folder permission granted`,
          priority: 2,
        };
      }
    }

    // 4. Check user type permission
    const userTypePerm = await this.folderPermissionRepository.findOne({
      where: {
        folderId,
        permissionName,
        entityType: FolderPermissionEntityType.USER_TYPE,
        entityId: user.userType,
      },
    });

    if (userTypePerm) {
      return {
        granted: true,
        reason: `User-type folder permission granted`,
        priority: 3,
      };
    }

    return null;
  }

  /**
   * Check inherited permission from parent folders
   */
  private async checkFolderPermissionInherited(
    userId: string,
    folderId: string,
    permissionName: FolderPermissionName,
    _user: User
  ): Promise<PermissionResolution | null> {
    // Get folder hierarchy
    const folderRepository = AppDataSource.getRepository('CabinetFolder');
    const folder = await folderRepository.findOne({
      where: { id: folderId },
    });

    if (!folder || !folder.parentId) {
      return null;
    }

    // Check parent folder permission recursively
    return await this.resolveFolderPermission(userId, folder.parentId, permissionName);
  }
}
