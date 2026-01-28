import { AppDataSource } from '../config/database';
import { CabinetFolder, FolderType } from '../models/CabinetFolder';
import { User } from '../models/User';

/**
 * Seed root folders for cabinet system
 */
export const seedRootFolders = async (): Promise<void> => {
  const folderRepository = AppDataSource.getRepository(CabinetFolder);
  const userRepository = AppDataSource.getRepository(User);

  try {
    // Get admin user to set as creator
    const adminUser = await userRepository.findOne({
      where: { email: 'admin@example.com' },
    });

    if (!adminUser) {
      console.error('[Seed] Admin user not found. Please run admin seed first.');
      throw new Error('Admin user not found');
    }

    // Define root folders
    const rootFolders = [
      {
        name: 'public',
        path: '/public',
        parentId: null,
        depth: 0,
        folderType: FolderType.PUBLIC,
      },
      {
        name: 'partner',
        path: '/partner',
        parentId: null,
        depth: 0,
        folderType: FolderType.PARTNER,
      },
      {
        name: 'enduser',
        path: '/enduser',
        parentId: null,
        depth: 0,
        folderType: FolderType.ENDUSER,
      },
      {
        name: 'folder',
        path: '/folder',
        parentId: null,
        depth: 0,
        folderType: FolderType.CUSTOM,
      },
    ];

    // Create each root folder if it doesn't exist
    for (const folderData of rootFolders) {
      const existingFolder = await folderRepository.findOne({
        where: { path: folderData.path },
      });

      if (existingFolder) {
        console.info(`[Seed] Root folder '${folderData.name}' already exists, skipping...`);
        continue;
      }

      const folder = new CabinetFolder();
      folder.name = folderData.name;
      folder.path = folderData.path;
      folder.parentId = folderData.parentId;
      folder.depth = folderData.depth;
      folder.folderType = folderData.folderType;
      folder.createdBy = adminUser.id;

      await folderRepository.save(folder);

      console.info(`[Seed] Root folder created: ${folderData.name} (${folderData.path})`);
    }

    console.info('[Seed] Root folders seed completed');
  } catch (error) {
    console.error('[Seed] Error creating root folders:', error);
    throw error;
  }
};
