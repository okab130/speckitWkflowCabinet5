import { DataSource, Repository } from 'typeorm';
import { CabinetFolder, FolderType } from '../models/CabinetFolder';

/**
 * Folder Service
 * Handles folder creation, retrieval, and hierarchical operations
 */
export class FolderService {
  private folderRepository: Repository<CabinetFolder>;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.folderRepository = dataSource.getRepository(CabinetFolder);
  }

  /**
   * Create a new folder
   */
  async createFolder(data: {
    name: string;
    parentId?: string | null;
    folderType: FolderType;
    partnerId?: string | null;
    userId?: string | null;
    createdBy: string;
  }): Promise<CabinetFolder> {
    // Calculate depth and validate
    const depth = await this.calculateDepth(data.parentId);
    this.validateDepth(depth);

    // Generate path from parent
    let path: string;
    if (data.parentId) {
      const parent = await this.folderRepository.findOne({
        where: { id: data.parentId },
      });
      if (!parent) {
        throw new Error(`Parent folder not found: ${data.parentId}`);
      }
      path = `${parent.path}/${data.name}`;
    } else {
      path = `/${data.name}`;
    }

    // Check if path already exists
    const existingFolder = await this.folderRepository.findOne({
      where: { path },
    });
    if (existingFolder) {
      throw new Error(`Folder already exists at path: ${path}`);
    }

    // Create folder
    const folder = this.folderRepository.create({
      name: data.name,
      path,
      parentId: data.parentId,
      depth,
      folderType: data.folderType,
      partnerId: data.partnerId,
      userId: data.userId,
      createdBy: data.createdBy,
    });

    await this.folderRepository.save(folder);

    console.log(`[FolderService] Created folder: ${path} (depth: ${depth})`);

    return folder;
  }

  /**
   * Get folder by path
   */
  async getFolderByPath(path: string): Promise<CabinetFolder | null> {
    return this.folderRepository.findOne({ where: { path } });
  }

  /**
   * Get folder by ID
   */
  async getFolderById(id: string): Promise<CabinetFolder | null> {
    return this.folderRepository.findOne({ where: { id } });
  }

  /**
   * Get subfolders (direct children)
   */
  async getSubfolders(parentId: string): Promise<CabinetFolder[]> {
    return this.folderRepository.find({
      where: { parentId },
      order: { name: 'ASC' },
    });
  }

  /**
   * Auto-create missing folders in a path
   * Creates intermediate folders if they don't exist
   */
  async autoCreateMissingFolders(
    path: string,
    createdBy: string,
    folderType: FolderType = FolderType.CUSTOM
  ): Promise<CabinetFolder> {
    // Normalize path
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const parts = normalizedPath.split('/').filter((p) => p.length > 0);

    if (parts.length === 0) {
      throw new Error('Invalid path: cannot be empty');
    }

    let currentPath = '';
    let parentId: string | null = null;

    // Create folders step by step
    for (let i = 0; i < parts.length; i++) {
      currentPath += `/${parts[i]}`;

      // Check if folder exists
      let folder = await this.getFolderByPath(currentPath);

      if (!folder) {
        // Create missing folder
        folder = await this.createFolder({
          name: parts[i],
          parentId,
          folderType,
          createdBy,
        });
        console.log(`[FolderService] Auto-created missing folder: ${currentPath}`);
      }

      parentId = folder.id;
    }

    // Return the final folder
    const finalFolder = await this.getFolderByPath(normalizedPath);
    if (!finalFolder) {
      throw new Error('Failed to create folder path');
    }

    return finalFolder;
  }

  /**
   * Calculate depth from parent
   */
  private async calculateDepth(parentId?: string | null): Promise<number> {
    if (!parentId) {
      return 0; // Root level
    }

    const parent = await this.folderRepository.findOne({
      where: { id: parentId },
    });

    if (!parent) {
      throw new Error(`Parent folder not found: ${parentId}`);
    }

    return parent.depth + 1;
  }

  /**
   * Validate depth is within allowed range (0-5)
   */
  private validateDepth(depth: number): void {
    if (depth < 0 || depth > 5) {
      throw new Error(`Folder depth must be between 0 and 5, got: ${depth}`);
    }
  }
}
