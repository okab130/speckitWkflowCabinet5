import { DataSource, Repository } from 'typeorm';
import { CabinetFile } from '../models/CabinetFile';
import { CabinetFileData } from '../models/CabinetFileData';

/**
 * File Upload Service
 * Handles file uploads with versioning and validation
 */
export class FileUploadService {
  private fileRepository: Repository<CabinetFile>;
  private fileDataRepository: Repository<CabinetFileData>;

  private readonly MAX_FILE_SIZE = 52428800; // 50MB in bytes
  private readonly MAX_VERSION = 999;

  constructor(private dataSource: DataSource) {
    this.fileRepository = dataSource.getRepository(CabinetFile);
    this.fileDataRepository = dataSource.getRepository(CabinetFileData);
  }

  /**
   * Upload a new file or new version of existing file
   */
  async uploadFile(data: {
    folderId: string;
    filename: string;
    extension: string;
    binaryData: Buffer;
    mimeType: string;
    uploadedBy: string;
    encryptionEnabled?: boolean;
    publicStartDate?: Date | null;
    publicEndDate?: Date | null;
  }): Promise<CabinetFile> {
    // Validate file size
    this.checkFileSize(data.binaryData.length);

    // Start transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Check if file with same name exists in folder
      const existingFile = await this.getDuplicateFile(
        data.folderId,
        data.filename,
        data.extension
      );

      let file: CabinetFile;
      let version = 1;

      if (existingFile) {
        // File exists - create new version
        console.log(`[FileUploadService] File exists, creating new version`);

        // Check version limit
        if (existingFile.currentVersion >= this.MAX_VERSION) {
          throw new Error(`Version limit reached (${this.MAX_VERSION})`);
        }

        // Increment version
        version = existingFile.currentVersion + 1;
        existingFile.currentVersion = version;
        existingFile.sizeBytes = data.binaryData.length;
        existingFile.mimeType = data.mimeType;
        existingFile.uploadedBy = data.uploadedBy;

        // Update encryption settings if provided
        if (data.encryptionEnabled !== undefined) {
          existingFile.encryptionEnabled = data.encryptionEnabled;
        }
        if (data.publicStartDate !== undefined) {
          existingFile.publicStartDate = data.publicStartDate;
        }
        if (data.publicEndDate !== undefined) {
          existingFile.publicEndDate = data.publicEndDate;
        }

        await queryRunner.manager.save(existingFile);
        file = existingFile;
      } else {
        // New file - create metadata
        console.log(`[FileUploadService] Creating new file metadata`);

        file = this.fileRepository.create({
          folderId: data.folderId,
          filename: data.filename,
          extension: data.extension,
          currentVersion: 1,
          sizeBytes: data.binaryData.length,
          mimeType: data.mimeType,
          encryptionEnabled: data.encryptionEnabled || false,
          publicStartDate: data.publicStartDate,
          publicEndDate: data.publicEndDate,
          uploadedBy: data.uploadedBy,
        });

        await queryRunner.manager.save(file);
      }

      // Save binary data
      const fileData = this.fileDataRepository.create({
        fileId: file.id,
        version,
        binaryData: data.binaryData,
        uploadedBy: data.uploadedBy,
      });

      await queryRunner.manager.save(fileData);

      // Commit transaction
      await queryRunner.commitTransaction();

      console.log(
        `[FileUploadService] File uploaded: ${data.filename}.${data.extension} (v${version}, ${data.binaryData.length} bytes)`
      );

      return file;
    } catch (error) {
      // Rollback on error
      await queryRunner.rollbackTransaction();
      console.error('[FileUploadService] Upload failed, transaction rolled back:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Check if file size is within limits
   */
  private checkFileSize(sizeBytes: number): void {
    if (sizeBytes > this.MAX_FILE_SIZE) {
      throw new Error(
        `File size exceeds maximum allowed size of ${this.MAX_FILE_SIZE / 1024 / 1024}MB`
      );
    }

    if (sizeBytes === 0) {
      throw new Error('File is empty (0 bytes)');
    }
  }

  /**
   * Get duplicate file in the same folder
   */
  private async getDuplicateFile(
    folderId: string,
    filename: string,
    extension: string
  ): Promise<CabinetFile | null> {
    return this.fileRepository.findOne({
      where: {
        folderId,
        filename,
        extension,
      },
    });
  }
}
