import { AppDataSource } from '../config/database';
import { ScreenPermission, ScreenPermissionName, PermissionEntityType } from '../models/ScreenPermission';

/**
 * ScreenPermissionService
 * Manages screen-level permissions
 */
export class ScreenPermissionService {
  private screenPermissionRepository = AppDataSource.getRepository(ScreenPermission);

  /**
   * Assign screen permission to an entity (user, role, partner, or user_type)
   */
  async assignScreenPermission(
    screenId: string,
    permissionName: ScreenPermissionName,
    entityType: PermissionEntityType,
    entityId: string,
    grantedBy: string
  ): Promise<ScreenPermission> {
    // Check if permission already exists
    const existing = await this.screenPermissionRepository.findOne({
      where: {
        screenId,
        permissionName,
        entityType,
        entityId,
      },
    });

    if (existing) {
      throw new Error(
        `Permission ${permissionName} already granted for ${entityType} ${entityId} on screen ${screenId}`
      );
    }

    const permission = this.screenPermissionRepository.create({
      screenId,
      permissionName,
      entityType,
      entityId,
      grantedBy,
    });

    return await this.screenPermissionRepository.save(permission);
  }

  /**
   * Check if an entity has permission on a screen
   */
  async hasScreenPermission(
    screenId: string,
    permissionName: ScreenPermissionName,
    entityType: PermissionEntityType,
    entityId: string
  ): Promise<boolean> {
    const permission = await this.screenPermissionRepository.findOne({
      where: {
        screenId,
        permissionName,
        entityType,
        entityId,
      },
    });

    return !!permission;
  }

  /**
   * Get all screens accessible to a user
   */
  async getUserScreens(userId: string): Promise<string[]> {
    const permissions = await this.screenPermissionRepository.find({
      where: {
        entityType: PermissionEntityType.USER,
        entityId: userId,
      },
    });

    // Extract unique screen IDs
    const screenIds = [...new Set(permissions.map((p) => p.screenId))];
    return screenIds;
  }

  /**
   * Get all permissions for a screen
   */
  async getScreenPermissions(screenId: string): Promise<ScreenPermission[]> {
    return await this.screenPermissionRepository.find({
      where: { screenId },
      order: { entityType: 'ASC', entityId: 'ASC' },
    });
  }

  /**
   * Get all permissions for an entity
   */
  async getEntityPermissions(
    entityType: PermissionEntityType,
    entityId: string
  ): Promise<ScreenPermission[]> {
    return await this.screenPermissionRepository.find({
      where: {
        entityType,
        entityId,
      },
      order: { screenId: 'ASC', permissionName: 'ASC' },
    });
  }

  /**
   * Revoke screen permission
   */
  async revokeScreenPermission(permissionId: string): Promise<void> {
    const permission = await this.screenPermissionRepository.findOne({
      where: { id: permissionId },
    });

    if (!permission) {
      throw new Error(`Permission ${permissionId} not found`);
    }

    await this.screenPermissionRepository.remove(permission);
  }

  /**
   * Revoke all permissions for a screen and entity
   */
  async revokeScreenPermissionsByEntity(
    screenId: string,
    entityType: PermissionEntityType,
    entityId: string
  ): Promise<number> {
    const permissions = await this.screenPermissionRepository.find({
      where: {
        screenId,
        entityType,
        entityId,
      },
    });

    if (permissions.length === 0) {
      return 0;
    }

    await this.screenPermissionRepository.remove(permissions);
    return permissions.length;
  }
}
