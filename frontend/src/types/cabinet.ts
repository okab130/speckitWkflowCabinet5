/**
 * Cabinet Types
 * Type definitions for cabinet file management
 */

export enum FolderType {
  PUBLIC = 'PUBLIC',
  PARTNER = 'PARTNER',
  ENDUSER = 'ENDUSER',
  CUSTOM = 'CUSTOM',
}

export interface CabinetFolder {
  id: string;
  name: string;
  path: string;
  parentId: string | null;
  depth: number;
  folderType: FolderType;
  partnerId?: string;
  userId?: string;
  createdAt: string;
}

export interface CabinetFile {
  id: string;
  folderId: string;
  filename: string;
  extension: string;
  currentVersion: number;
  sizeBytes: number;
  mimeType: string;
  encryptionEnabled: boolean;
  publicStartDate?: string;
  publicEndDate?: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileVersion {
  id: string;
  fileId: string;
  version: number;
  uploadedAt: string;
  uploadedBy: string;
  sizeBytes: number;
}
