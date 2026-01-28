import api from './api';
import { CabinetFile, CabinetFolder, FileVersion } from '../types/cabinet';

/**
 * Cabinet Service
 * Handles all cabinet-related API calls
 */

export interface UploadFileResponse {
  success: boolean;
  message: string;
  fileId?: string;
}

export interface FolderFilesResponse {
  files: CabinetFile[];
  folder: CabinetFolder;
}

export interface FileVersionsResponse {
  versions: FileVersion[];
}

/**
 * Upload a file to cabinet
 */
export const uploadFile = async (formData: FormData): Promise<UploadFileResponse> => {
  try {
    const response = await api.post<UploadFileResponse>('/cabinet/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('[CabinetService] Failed to upload file:', error);
    throw error;
  }
};

/**
 * Get all files in a folder
 */
export const getFolderFiles = async (folderId: string): Promise<FolderFilesResponse> => {
  try {
    const response = await api.get<FolderFilesResponse>(`/cabinet/folders/${folderId}/files`);
    return response.data;
  } catch (error) {
    console.error('[CabinetService] Failed to get folder files:', error);
    throw error;
  }
};

/**
 * Download a file (with optional version)
 */
export const downloadFile = async (fileId: string, version?: number): Promise<Blob> => {
  try {
    const url = version 
      ? `/cabinet/files/${fileId}/download?version=${version}`
      : `/cabinet/files/${fileId}/download`;
    
    const response = await api.get(url, {
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    console.error('[CabinetService] Failed to download file:', error);
    throw error;
  }
};

/**
 * Get all versions of a file
 */
export const getFileVersions = async (fileId: string): Promise<FileVersionsResponse> => {
  try {
    const response = await api.get<FileVersionsResponse>(`/cabinet/files/${fileId}/versions`);
    return response.data;
  } catch (error) {
    console.error('[CabinetService] Failed to get file versions:', error);
    throw error;
  }
};

/**
 * Get folder hierarchy
 */
export const getFolderHierarchy = async (): Promise<CabinetFolder[]> => {
  try {
    const response = await api.get<{ folders: CabinetFolder[] }>('/cabinet/folders');
    return response.data.folders;
  } catch (error) {
    console.error('[CabinetService] Failed to get folder hierarchy:', error);
    throw error;
  }
};

const cabinetService = {
  uploadFile,
  getFolderFiles,
  downloadFile,
  getFileVersions,
  getFolderHierarchy,
};

export default cabinetService;
