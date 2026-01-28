import { AppDataSource } from '../config/database';
import { ScreenPermission, ScreenPermissionName, PermissionEntityType } from '../models/ScreenPermission';
import { FolderPermission, FolderPermissionName, FolderPermissionEntityType } from '../models/FolderPermission';
import { User, UserType } from '../models/User';
import { CabinetFolder, FolderType } from '../models/CabinetFolder';

/**
 * Seed default permissions
 * Sets up initial permissions for different user types and roles
 */
export const seedDefaultPermissions = async (): Promise<void> => {
  const screenPermissionRepository = AppDataSource.getRepository(ScreenPermission);
  const folderPermissionRepository = AppDataSource.getRepository(FolderPermission);
  const userRepository = AppDataSource.getRepository(User);
  const cabinetFolderRepository = AppDataSource.getRepository(CabinetFolder);

  try {
    // Get admin user for granted_by
    const adminUser = await userRepository.findOne({
      where: { userType: UserType.ADMIN },
    });

    if (!adminUser) {
      console.error('[Seed] Admin user not found. Please run admin seed first.');
      throw new Error('Admin user not found');
    }

    console.info('[Seed] Seeding default permissions...');

    /**
     * SCREEN PERMISSIONS
     */

    // Admin: All access to all screens
    const adminScreens = ['cabinet', 'users', 'settings', 'permissions', 'workflows'];
    const adminPermissions = [
      ScreenPermissionName.VIEW,
      ScreenPermissionName.CREATE,
      ScreenPermissionName.EDIT,
      ScreenPermissionName.DELETE,
      ScreenPermissionName.APPROVE,
      ScreenPermissionName.MANAGE,
    ];

    for (const screenId of adminScreens) {
      for (const permission of adminPermissions) {
        const existing = await screenPermissionRepository.findOne({
          where: {
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.ADMIN,
          },
        });

        if (!existing) {
          const screenPerm = screenPermissionRepository.create({
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.ADMIN,
            grantedBy: adminUser.id,
          });

          await screenPermissionRepository.save(screenPerm);
          console.info(
            `[Seed] Screen permission created: ${permission} on ${screenId} for admins`
          );
        }
      }
    }

    // Internal users: Cabinet and workflows access
    const internalScreens = ['cabinet', 'workflows'];
    const internalPermissions = [
      ScreenPermissionName.VIEW,
      ScreenPermissionName.CREATE,
      ScreenPermissionName.EDIT,
    ];

    for (const screenId of internalScreens) {
      for (const permission of internalPermissions) {
        const existing = await screenPermissionRepository.findOne({
          where: {
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.INTERNAL,
          },
        });

        if (!existing) {
          const screenPerm = screenPermissionRepository.create({
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.INTERNAL,
            grantedBy: adminUser.id,
          });

          await screenPermissionRepository.save(screenPerm);
          console.info(
            `[Seed] Screen permission created: ${permission} on ${screenId} for internal users`
          );
        }
      }
    }

    // Partners: Cabinet and workflows view/read-only
    const partnerScreens = ['cabinet', 'workflows'];
    const partnerPermissions = [ScreenPermissionName.VIEW];

    for (const screenId of partnerScreens) {
      for (const permission of partnerPermissions) {
        const existing = await screenPermissionRepository.findOne({
          where: {
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.PARTNER,
          },
        });

        if (!existing) {
          const screenPerm = screenPermissionRepository.create({
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.PARTNER,
            grantedBy: adminUser.id,
          });

          await screenPermissionRepository.save(screenPerm);
          console.info(
            `[Seed] Screen permission created: ${permission} on ${screenId} for partners`
          );
        }
      }
    }

    // End users: Cabinet and workflows view-only
    const endUserScreens = ['cabinet', 'workflows'];
    const endUserPermissions = [ScreenPermissionName.VIEW];

    for (const screenId of endUserScreens) {
      for (const permission of endUserPermissions) {
        const existing = await screenPermissionRepository.findOne({
          where: {
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.ENDUSER,
          },
        });

        if (!existing) {
          const screenPerm = screenPermissionRepository.create({
            screenId,
            permissionName: permission,
            entityType: PermissionEntityType.USER_TYPE,
            entityId: UserType.ENDUSER,
            grantedBy: adminUser.id,
          });

          await screenPermissionRepository.save(screenPerm);
          console.info(
            `[Seed] Screen permission created: ${permission} on ${screenId} for end users`
          );
        }
      }
    }

    /**
     * FOLDER PERMISSIONS
     */

    // Get root folders
    const publicFolder = await cabinetFolderRepository.findOne({
      where: { path: '/public', folderType: FolderType.PUBLIC },
    });

    const partnerFolders = await cabinetFolderRepository.find({
      where: { folderType: FolderType.PARTNER },
    });

    const endUserFolders = await cabinetFolderRepository.find({
      where: { folderType: FolderType.ENDUSER },
    });

    if (publicFolder) {
      // Admin: Full access to public folders
      let adminPublicPerm = await folderPermissionRepository.findOne({
        where: {
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.WRITE,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.ADMIN,
        },
      });

      if (!adminPublicPerm) {
        adminPublicPerm = folderPermissionRepository.create({
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.WRITE,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.ADMIN,
          grantedBy: adminUser.id,
        });

        await folderPermissionRepository.save(adminPublicPerm);
        console.info('[Seed] Folder permission: write on /public for admins');
      }

      // Internal users: Write access to public folders
      let internalPublicPerm = await folderPermissionRepository.findOne({
        where: {
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.WRITE,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.INTERNAL,
        },
      });

      if (!internalPublicPerm) {
        internalPublicPerm = folderPermissionRepository.create({
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.WRITE,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.INTERNAL,
          grantedBy: adminUser.id,
        });

        await folderPermissionRepository.save(internalPublicPerm);
        console.info('[Seed] Folder permission: write on /public for internal users');
      }

      // Partners: Read-only access to public folders
      let partnerPublicPerm = await folderPermissionRepository.findOne({
        where: {
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.READ,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.PARTNER,
        },
      });

      if (!partnerPublicPerm) {
        partnerPublicPerm = folderPermissionRepository.create({
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.READ,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.PARTNER,
          grantedBy: adminUser.id,
        });

        await folderPermissionRepository.save(partnerPublicPerm);
        console.info('[Seed] Folder permission: read on /public for partners');
      }

      // End users: Read-only access to public folders
      let endUserPublicPerm = await folderPermissionRepository.findOne({
        where: {
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.READ,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.ENDUSER,
        },
      });

      if (!endUserPublicPerm) {
        endUserPublicPerm = folderPermissionRepository.create({
          folderId: publicFolder.id,
          permissionName: FolderPermissionName.READ,
          entityType: FolderPermissionEntityType.USER_TYPE,
          entityId: UserType.ENDUSER,
          grantedBy: adminUser.id,
        });

        await folderPermissionRepository.save(endUserPublicPerm);
        console.info('[Seed] Folder permission: read on /public for end users');
      }
    }

    // Partners: Read-only access to their own folders
    for (const partnerFolder of partnerFolders) {
      if (partnerFolder.partnerId) {
        let partnerOwnPerm = await folderPermissionRepository.findOne({
          where: {
            folderId: partnerFolder.id,
            permissionName: FolderPermissionName.READ,
            entityType: FolderPermissionEntityType.PARTNER,
            entityId: partnerFolder.partnerId,
          },
        });

        if (!partnerOwnPerm) {
          partnerOwnPerm = folderPermissionRepository.create({
            folderId: partnerFolder.id,
            permissionName: FolderPermissionName.READ,
            entityType: FolderPermissionEntityType.PARTNER,
            entityId: partnerFolder.partnerId,
            grantedBy: adminUser.id,
          });

          await folderPermissionRepository.save(partnerOwnPerm);
          console.info(
            `[Seed] Folder permission: read on partner folder for partner ${partnerFolder.partnerId}`
          );
        }
      }
    }

    // End users: Read-only access to their own folders
    for (const userFolder of endUserFolders) {
      if (userFolder.userId) {
        let endUserOwnPerm = await folderPermissionRepository.findOne({
          where: {
            folderId: userFolder.id,
            permissionName: FolderPermissionName.READ,
            entityType: FolderPermissionEntityType.USER,
            entityId: userFolder.userId,
          },
        });

        if (!endUserOwnPerm) {
          endUserOwnPerm = folderPermissionRepository.create({
            folderId: userFolder.id,
            permissionName: FolderPermissionName.READ,
            entityType: FolderPermissionEntityType.USER,
            entityId: userFolder.userId,
            grantedBy: adminUser.id,
          });

          await folderPermissionRepository.save(endUserOwnPerm);
          console.info(
            `[Seed] Folder permission: read on end user folder for user ${userFolder.userId}`
          );
        }
      }
    }

    console.info('[Seed] Default permissions seed completed');
  } catch (error) {
    console.error('[Seed] Error seeding default permissions:', error);
    throw error;
  }
};
