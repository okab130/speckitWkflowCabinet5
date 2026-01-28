import { DataSource, Repository } from 'typeorm';
import { CabinetFile } from '../models/CabinetFile';
import { CabinetFileData } from '../models/CabinetFileData';
import { UserDetail } from '../models/UserDetail';
import { PDFEncryptionService } from './PDFEncryptionService';

/**
 * File Download Service
 * Handles file download with encryption and version management
 */
export class FileDownloadService {
  private fileRepository: Repository<CabinetFile>;
  private fileDataRepository: Repository<CabinetFileData>;
  private userDetailRepository: Repository<UserDetail>;
  private pdfEncryptionService: PDFEncryptionService;

  // @ts-ignore - dataSource is injected via constructor
  constructor(private dataSource: DataSource) {
    this.fileRepository = dataSource.getRepository(CabinetFile);
    this.fileDataRepository = dataSource.getRepository(CabinetFileData);
    this.userDetailRepository = dataSource.getRepository(UserDetail);
    this.pdfEncryptionService = new PDFEncryptionService();
  }

  /**
   * Download file by ID and version
   * Returns binary data with metadata
   */
  async downloadFile(
    fileId: string,
    version?: number,
    userId?: string
  ): Promise<{
    binaryData: Buffer;
    filename: string;
    extension: string;
    mimeType: string;
    version: number;
    sizeBytes: number;
  }> {
    // Get file metadata
    const file = await this.fileRepository.findOne({
      where: { id: fileId },
    });

    if (!file) {
      throw new Error(`File not found: ${fileId}`);
    }

    // Determine version to download (default to latest)
    const targetVersion = version || file.currentVersion;

    // Get file data for specific version
    const fileData = await this.fileDataRepository.findOne({
      where: {
        fileId,
        version: targetVersion,
      },
    });

    if (!fileData) {
      throw new Error(`File version ${targetVersion} not found for file ${fileId}`);
    }

    let binaryData = fileData.binaryData;

    // Apply PDF encryption if enabled
    if (file.encryptionEnabled && userId) {
      console.log(`[FileDownloadService] Encryption enabled, applying PDF encryption`);

      try {
        const password = await this.getUserPDFPassword(userId);
        if (password) {
          binaryData = await this.applyPDFEncryption(
            binaryData,
            password,
            `${file.filename}.${file.extension}`
          );
        } else {
          console.warn(
            `[FileDownloadService] User ${userId} has no PDF encryption password, skipping encryption`
          );
        }
      } catch (error) {
        console.error('[FileDownloadService] Error applying encryption:', error);
        throw new Error('Failed to apply PDF encryption');
      }
    }

    console.log(
      `[FileDownloadService] Downloaded ${file.filename}.${file.extension} v${targetVersion} (${binaryData.length} bytes)`
    );

    return {
      binaryData,
      filename: file.filename,
      extension: file.extension,
      mimeType: file.mimeType,
      version: targetVersion,
      sizeBytes: binaryData.length,
    };
  }

  /**
   * Apply PDF encryption to file data
   */
  private async applyPDFEncryption(
    binaryData: Buffer,
    password: string,
    filename: string
  ): Promise<Buffer> {
    try {
      const encrypted = await this.pdfEncryptionService.encryptPDF(binaryData, password);
      console.log(`[FileDownloadService] Applied PDF encryption to ${filename}`);
      return encrypted;
    } catch (error) {
      console.error('[FileDownloadService] PDF encryption failed:', error);
      throw error;
    }
  }

  /**
   * Get user's PDF encryption password from UserDetail
   */
  private async getUserPDFPassword(userId: string): Promise<string | null> {
    const userDetail = await this.userDetailRepository.findOne({
      where: { userId },
    });

    if (!userDetail) {
      console.warn(`[FileDownloadService] UserDetail not found for user ${userId}`);
      return null;
    }

    return userDetail.pdfEncryptionPassword || null;
  }

  /**
   * Check if file is publicly accessible
   */
  async isFilePublic(fileId: string): Promise<boolean> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId },
    });

    if (!file) {
      return false;
    }

    // Check if file has public dates set
    if (!file.publicStartDate || !file.publicEndDate) {
      return false;
    }

    const now = new Date();
    const startDate = new Date(file.publicStartDate);
    const endDate = new Date(file.publicEndDate);

    // Check if current date is within public range
    return now >= startDate && now <= endDate;
  }
}
