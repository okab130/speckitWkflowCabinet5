import { AppDataSource } from '../config/database';
import { FolderPermission, FolderPermissionName, FolderPermissionEntityType } from '../models/FolderPermission';
import { CabinetFolder } from '../models/CabinetFolder';

/**
 * FolderPermissionService
 * Manages folder-level permissions with inheritance support
 */
export class FolderPermissionService {
  private folderPermissionRepository = AppDataSource.getRepository(FolderPermission);
  private cabinetFolderRepository = AppDataSource.getRepository(CabinetFolder);

  /**
   * Assign folder permission to an entity (user, role, partner, or user_type)
   */
  async assignFolderPermission(
    folderId: string,
    permissionName: FolderPermissionName,
    entityType: FolderPermissionEntityType,
    entityId: string,
    grantedBy: string,
    isInherited: boolean = false
  ): Promise<FolderPermission> {
    // Verify folder exists
    const folder = await this.cabinetFolderRepository.findOne({
      where: { id: folderId },
    });

    if (!folder) {
      throw new Error(`Folder ${folderId} not found`);
    }

    // Check if permission already exists
    const existing = await this.folderPermissionRepository.findOne({
      where: {
        folderId,
        permissionName,
        entityType,
        entityId,
      },
    });

    if (existing) {
      throw new Error(
        `Permission ${permissionName} already granted for ${entityType} ${entityId} on folder ${folderId}`
      );
    }

    const permission = this.folderPermissionRepository.create({
      folderId,
      permissionName,
      entityType,
      entityId,
      grantedBy,
      isInherited,
    });

    return await this.folderPermissionRepository.save(permission);
  }

  /**
   * Check if an entity has permission on a folder (including inherited)
   */
  async hasFolderPermission(
    folderId: string,
    permissionName: FolderPermissionName,
    entityType: FolderPermissionEntityType,
    entityId: string
  ): Promise<boolean> {
    // Check direct permission
    const directPermission = await this.folderPermissionRepository.findOne({
      where: {
        folderId,
        permissionName,
        entityType,
        entityId,
      },
    });

    if (directPermission) {
      return true;
    }

    // Check inherited permission from parent
    const folder = await this.cabinetFolderRepository.findOne({
      where: { id: folderId },
    });

    if (folder && folder.parentId) {
      return await this.hasFolderPermission(
        folder.parentId,
        permissionName,
        entityType,
        entityId
      );
    }

    return false;
  }

  /**
   * Get all folders accessible to a user
   */
  async getUserFolders(userId: string): Promise<string[]> {
    const permissions = await this.folderPermissionRepository.find({
      where: {
        entityType: FolderPermissionEntityType.USER,
        entityId: userId,
      },
    });

    // Extract unique folder IDs
    const folderIds = [...new Set(permissions.map((p) => p.folderId))];
    return folderIds;
  }

  /**
   * Get all permissions for a folder
   */
  async getFolderPermissions(folderId: string): Promise<FolderPermission[]> {
    return await this.folderPermissionRepository.find({
      where: { folderId },
      order: { entityType: 'ASC', entityId: 'ASC' },
    });
  }

  /**
   * Get all permissions for an entity
   */
  async getEntityPermissions(
    entityType: FolderPermissionEntityType,
    entityId: string
  ): Promise<FolderPermission[]> {
    return await this.folderPermissionRepository.find({
      where: {
        entityType,
        entityId,
      },
      order: { folderId: 'ASC', permissionName: 'ASC' },
    });
  }

  /**
   * Inherit parent folder permissions to a child folder
   * Used when creating child folders or updating permission inheritance
   */
  async inheritParentPermissions(folderId: string): Promise<number> {
    const folder = await this.cabinetFolderRepository.findOne({
      where: { id: folderId },
    });

    if (!folder || !folder.parentId) {
      return 0;
    }

    // Get parent permissions
    const parentPermissions = await this.folderPermissionRepository.find({
      where: { folderId: folder.parentId },
    });

    let inheritedCount = 0;

    // Grant each parent permission to the child folder
    for (const parentPerm of parentPermissions) {
      try {
        // Check if permission already exists (child override)
        const existing = await this.folderPermissionRepository.findOne({
          where: {
            folderId,
            permissionName: parentPerm.permissionName,
            entityType: parentPerm.entityType,
            entityId: parentPerm.entityId,
          },
        });

        if (!existing) {
          const childPerm = this.folderPermissionRepository.create({
            folderId,
            permissionName: parentPerm.permissionName,
            entityType: parentPerm.entityType,
            entityId: parentPerm.entityId,
            grantedBy: parentPerm.grantedBy,
            isInherited: true,
          });

          await this.folderPermissionRepository.save(childPerm);
          inheritedCount++;
        }
      } catch (error) {
        console.warn('[FolderPermissionService] Error inheriting permission:', error);
        // Continue with other permissions
      }
    }

    return inheritedCount;
  }

  /**
   * Override inherited permission with explicit permission
   * Child folder can explicitly grant/revoke permissions independent of parent
   */
  async overrideInheritedPermission(
    folderId: string,
    permissionName: FolderPermissionName,
    entityType: FolderPermissionEntityType,
    entityId: string,
    grantedBy: string
  ): Promise<FolderPermission> {
    // Find inherited permission
    const inherited = await this.folderPermissionRepository.findOne({
      where: {
        folderId,
        permissionName,
        entityType,
        entityId,
        isInherited: true,
      },
    });

    if (!inherited) {
      throw new Error('No inherited permission to override');
    }

    // Update to explicit permission
    inherited.isInherited = false;
    inherited.grantedBy = grantedBy;
    inherited.grantedAt = new Date();

    return await this.folderPermissionRepository.save(inherited);
  }

  /**
   * Remove inherited permissions when child overrides parent
   */
  async removeInheritedPermission(
    folderId: string,
    permissionName: FolderPermissionName,
    entityType: FolderPermissionEntityType,
    entityId: string
  ): Promise<void> {
    const permission = await this.folderPermissionRepository.findOne({
      where: {
        folderId,
        permissionName,
        entityType,
        entityId,
        isInherited: true,
      },
    });

    if (permission) {
      await this.folderPermissionRepository.remove(permission);
    }
  }

  /**
   * Revoke folder permission
   */
  async revokeFolderPermission(permissionId: string): Promise<void> {
    const permission = await this.folderPermissionRepository.findOne({
      where: { id: permissionId },
    });

    if (!permission) {
      throw new Error(`Permission ${permissionId} not found`);
    }

    await this.folderPermissionRepository.remove(permission);
  }

  /**
   * Revoke all permissions for a folder and entity
   */
  async revokeFolderPermissionsByEntity(
    folderId: string,
    entityType: FolderPermissionEntityType,
    entityId: string
  ): Promise<number> {
    const permissions = await this.folderPermissionRepository.find({
      where: {
        folderId,
        entityType,
        entityId,
      },
    });

    if (permissions.length === 0) {
      return 0;
    }

    await this.folderPermissionRepository.remove(permissions);
    return permissions.length;
  }

  /**
   * Cascade revoke permissions for all child folders
   * When revoking permission from parent, optionally cascade to children
   */
  async revokeChildPermissions(
    folderId: string,
    entityType: FolderPermissionEntityType,
    entityId: string,
    includeNonInherited: boolean = false
  ): Promise<number> {
    // Get all child folders
    const children = await this.cabinetFolderRepository.find({
      where: { parentId: folderId },
    });

    let revokedCount = 0;

    for (const child of children) {
      // Find permissions to revoke
      const query: any = {
        folderId: child.id,
        entityType,
        entityId,
      };

      if (!includeNonInherited) {
        query.isInherited = true;
      }

      const permissions = await this.folderPermissionRepository.find({
        where: query,
      });

      if (permissions.length > 0) {
        await this.folderPermissionRepository.remove(permissions);
        revokedCount += permissions.length;
      }

      // Recursively revoke from grandchildren
      const grandchildCount = await this.revokeChildPermissions(
        child.id,
        entityType,
        entityId,
        includeNonInherited
      );
      revokedCount += grandchildCount;
    }

    return revokedCount;
  }
}
