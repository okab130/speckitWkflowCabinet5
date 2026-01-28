import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { FileUploadService } from '../services/FileUploadService';
import { FileDownloadService } from '../services/FileDownloadService';
import { FileVersionService } from '../services/FileVersionService';
import { FolderService } from '../services/FolderService';
import { AppDataSource } from '../config/database';
import path from 'path';

const fileUploadService = new FileUploadService(AppDataSource);
const fileDownloadService = new FileDownloadService(AppDataSource);
const fileVersionService = new FileVersionService(AppDataSource);
const folderService = new FolderService(AppDataSource);

/**
 * POST /api/cabinet/upload
 * Upload file to cabinet
 */
export const uploadFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  // Validate internal user
  if (!req.user || !req.user.isInternal) {
    res.status(403).json({
      error: 'Access denied',
      message: 'Only internal users can upload files',
    });
    return;
  }

  // Validate file
  if (!req.file) {
    res.status(400).json({
      error: 'Validation error',
      message: 'No file provided',
    });
    return;
  }

  // Validate required fields
  const { folderId, encryptionEnabled, publicStartDate, publicEndDate } = req.body;

  if (!folderId) {
    res.status(400).json({
      error: 'Validation error',
      message: 'folderId is required',
    });
    return;
  }

  // Parse filename and extension
  const originalName = req.file.originalname;
  const ext = path.extname(originalName);
  const filename = path.basename(originalName, ext);
  const extension = ext.slice(1); // Remove leading dot

  if (!filename || !extension) {
    res.status(400).json({
      error: 'Validation error',
      message: 'Invalid filename',
    });
    return;
  }

  // Upload file
  const file = await fileUploadService.uploadFile({
    folderId,
    filename,
    extension,
    binaryData: req.file.buffer,
    mimeType: req.file.mimetype,
    uploadedBy: req.user.userId,
    encryptionEnabled: encryptionEnabled === 'true' || encryptionEnabled === true,
    publicStartDate: publicStartDate ? new Date(publicStartDate) : null,
    publicEndDate: publicEndDate ? new Date(publicEndDate) : null,
  });

  res.status(201).json({
    message: 'File uploaded successfully',
    file: {
      id: file.id,
      filename: file.filename,
      extension: file.extension,
      version: file.currentVersion,
      sizeBytes: file.sizeBytes,
      mimeType: file.mimeType,
    },
  });
});

/**
 * GET /api/cabinet/folders/:id/files
 * List files in a folder
 */
export const listFolderFiles = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  // Get folder
  const folder = await folderService.getFolderById(id);

  if (!folder) {
    res.status(404).json({
      error: 'Not found',
      message: 'Folder not found',
    });
    return;
  }

  // Get files in folder
  const fileRepository = AppDataSource.getRepository('CabinetFile');
  const files = await fileRepository.find({
    where: { folderId: id },
    order: { filename: 'ASC' },
  });

  res.json({
    folder: {
      id: folder.id,
      name: folder.name,
      path: folder.path,
      folderType: folder.folderType,
    },
    files: files.map((file: any) => ({
      id: file.id,
      filename: file.filename,
      extension: file.extension,
      currentVersion: file.currentVersion,
      sizeBytes: file.sizeBytes,
      mimeType: file.mimeType,
      encryptionEnabled: file.encryptionEnabled,
      uploadedAt: file.uploadedAt,
      uploadedBy: file.uploadedBy,
    })),
  });
});

/**
 * GET /api/cabinet/files/:id/download
 * Download file (optional query param: version)
 */
export const downloadFile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const version = req.query.version ? parseInt(req.query.version as string) : undefined;

  // Download file
  const fileData = await fileDownloadService.downloadFile(
    id,
    version,
    req.user?.userId
  );

  // Set headers for download
  res.setHeader('Content-Type', fileData.mimeType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${fileData.filename}.${fileData.extension}"`
  );
  res.setHeader('Content-Length', fileData.sizeBytes);

  // Stream binary data
  res.send(fileData.binaryData);
});

/**
 * GET /api/cabinet/files/:id/versions
 * Get file version history
 */
export const getFileVersions = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  // Get versions
  const versions = await fileVersionService.getFileVersions(id);

  res.json({
    fileId: id,
    versions,
  });
});

// Export controller
export const CabinetController = {
  uploadFile,
  listFolderFiles,
  downloadFile,
  getFileVersions,
};
