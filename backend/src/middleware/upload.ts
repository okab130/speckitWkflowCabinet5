import multer from 'multer';

/**
 * Multer configuration for file uploads
 * Uses memory storage to store files in Buffer (for BYTEA storage)
 */
const storage = multer.memoryStorage();

/**
 * Upload middleware with file size limit
 * Max file size: 50MB (52428800 bytes)
 */
export const upload = multer({
  storage,
  limits: {
    fileSize: 52428800, // 50MB
  },
});
