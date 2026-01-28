import {
  FileOutlined,
  FileImageOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  FileZipOutlined,
  FileUnknownOutlined,
  FileVideoOutlined,
  FileAudioOutlined,
} from '@ant-design/icons';

/**
 * File Icon Mapping Utilities
 * 
 * Maps file extensions to appropriate Ant Design icons
 * Returns a React component for file type visualization
 */

// File extension to icon mapping
const extensionIconMap: Record<string, React.ReactNode> = {
  // Images
  'jpg': <FileImageOutlined />,
  'jpeg': <FileImageOutlined />,
  'png': <FileImageOutlined />,
  'gif': <FileImageOutlined />,
  'bmp': <FileImageOutlined />,
  'svg': <FileImageOutlined />,
  'webp': <FileImageOutlined />,
  
  // Documents
  'pdf': <FilePdfOutlined />,
  'doc': <FileWordOutlined />,
  'docx': <FileWordOutlined />,
  'txt': <FileTextOutlined />,
  'md': <FileTextOutlined />,
  'rtf': <FileTextOutlined />,
  
  // Spreadsheets
  'xls': <FileExcelOutlined />,
  'xlsx': <FileExcelOutlined />,
  'csv': <FileExcelOutlined />,
  'tsv': <FileExcelOutlined />,
  
  // Archives
  'zip': <FileZipOutlined />,
  'rar': <FileZipOutlined />,
  'tar': <FileZipOutlined />,
  'gz': <FileZipOutlined />,
  '7z': <FileZipOutlined />,
  
  // Video
  'mp4': <FileVideoOutlined />,
  'avi': <FileVideoOutlined />,
  'mov': <FileVideoOutlined />,
  'mkv': <FileVideoOutlined />,
  'webm': <FileVideoOutlined />,
  'm4v': <FileVideoOutlined />,
  
  // Audio
  'mp3': <FileAudioOutlined />,
  'wav': <FileAudioOutlined />,
  'm4a': <FileAudioOutlined />,
  'flac': <FileAudioOutlined />,
  'aac': <FileAudioOutlined />,
};

/**
 * Get icon for file extension
 * 
 * @param filename - File name including extension
 * @returns React component for the file type icon
 */
export const getFileIcon = (filename: string): React.ReactNode => {
  if (!filename) {
    return <FileUnknownOutlined />;
  }
  
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  return extensionIconMap[extension] || <FileUnknownOutlined />;
};

/**
 * Get file type category
 * 
 * @param filename - File name including extension
 * @returns File type category
 */
export const getFileTypeCategory = (
  filename: string
): 'image' | 'document' | 'spreadsheet' | 'archive' | 'video' | 'audio' | 'unknown' => {
  if (!filename) {
    return 'unknown';
  }
  
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'];
  const docExts = ['pdf', 'doc', 'docx', 'txt', 'md', 'rtf'];
  const sheetExts = ['xls', 'xlsx', 'csv', 'tsv'];
  const archiveExts = ['zip', 'rar', 'tar', 'gz', '7z'];
  const videoExts = ['mp4', 'avi', 'mov', 'mkv', 'webm', 'm4v'];
  const audioExts = ['mp3', 'wav', 'm4a', 'flac', 'aac'];
  
  if (imageExts.includes(extension)) return 'image';
  if (docExts.includes(extension)) return 'document';
  if (sheetExts.includes(extension)) return 'spreadsheet';
  if (archiveExts.includes(extension)) return 'archive';
  if (videoExts.includes(extension)) return 'video';
  if (audioExts.includes(extension)) return 'audio';
  
  return 'unknown';
};

/**
 * Check if file is editable in browser
 * 
 * @param filename - File name including extension
 * @returns Whether file can be edited in browser
 */
export const isEditableFile = (filename: string): boolean => {
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  const editableExts = ['txt', 'md', 'json', 'yaml', 'yml', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx'];
  return editableExts.includes(extension);
};

/**
 * Check if file is previewable
 * 
 * @param filename - File name including extension
 * @returns Whether file can be previewed
 */
export const isPreviewableFile = (filename: string): boolean => {
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  const previewableExts = [
    'jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', // Images
    'pdf', // PDF
    'txt', 'md', // Text
  ];
  return previewableExts.includes(extension);
};

export default {
  getFileIcon,
  getFileTypeCategory,
  isEditableFile,
  isPreviewableFile,
};
