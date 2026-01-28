import { DataSource, Repository } from 'typeorm';
import { CabinetFile } from '../models/CabinetFile';
import { CabinetFileData } from '../models/CabinetFileData';

/**
 * File Version Service
 * Handles file version queries and validation
 */
export class FileVersionService {
  private fileRepository: Repository<CabinetFile>;
  private fileDataRepository: Repository<CabinetFileData>;

  private readonly MAX_VERSION = 999;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.fileRepository = dataSource.getRepository(CabinetFile);
    this.fileDataRepository = dataSource.getRepository(CabinetFileData);
  }

  /**
   * Get all versions of a file (without binary data)
   */
  async getFileVersions(fileId: string): Promise<
    Array<{
      id: string;
      version: number;
      uploadedAt: Date;
      uploadedBy: string;
    }>
  > {
    const versions = await this.fileDataRepository.find({
      where: { fileId },
      select: ['id', 'version', 'uploadedAt', 'uploadedBy'],
      order: { version: 'DESC' },
    });

    console.log(`[FileVersionService] Retrieved ${versions.length} versions for file ${fileId}`);

    return versions;
  }

  /**
   * Get specific version metadata (without binary data)
   */
  async getFileVersion(
    fileId: string,
    version: number
  ): Promise<{
    id: string;
    version: number;
    uploadedAt: Date;
    uploadedBy: string;
  } | null> {
    const versionData = await this.fileDataRepository.findOne({
      where: { fileId, version },
      select: ['id', 'version', 'uploadedAt', 'uploadedBy'],
    });

    if (!versionData) {
      console.log(
        `[FileVersionService] Version ${version} not found for file ${fileId}`
      );
      return null;
    }

    return versionData;
  }

  /**
   * Check if file is within version limit
   */
  async checkVersionLimit(fileId: string): Promise<void> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId },
    });

    if (!file) {
      throw new Error(`File not found: ${fileId}`);
    }

    if (file.currentVersion >= this.MAX_VERSION) {
      throw new Error(
        `Version limit reached for file ${fileId} (${this.MAX_VERSION} versions)`
      );
    }
  }

  /**
   * Get version count for a file
   */
  async getVersionCount(fileId: string): Promise<number> {
    const count = await this.fileDataRepository.count({
      where: { fileId },
    });

    return count;
  }

  /**
   * Get latest version number
   */
  async getLatestVersion(fileId: string): Promise<number> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId },
      select: ['currentVersion'],
    });

    if (!file) {
      throw new Error(`File not found: ${fileId}`);
    }

    return file.currentVersion;
  }
}
