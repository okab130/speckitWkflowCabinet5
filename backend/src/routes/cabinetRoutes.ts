import { Router } from 'express';
import { CabinetController } from '../controllers/CabinetController';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

/**
 * POST /api/cabinet/upload
 * Upload file to cabinet
 * Requires authentication and internal user role
 */
router.post('/upload', authenticate, upload.single('file'), CabinetController.uploadFile);

/**
 * GET /api/cabinet/folders/:id/files
 * List files in a folder
 * Requires authentication
 */
router.get('/folders/:id/files', authenticate, CabinetController.listFolderFiles);

/**
 * GET /api/cabinet/files/:id/download
 * Download file (optional query param: version)
 * Requires authentication
 */
router.get('/files/:id/download', authenticate, CabinetController.downloadFile);

/**
 * GET /api/cabinet/files/:id/versions
 * Get file version history
 * Requires authentication
 */
router.get('/files/:id/versions', authenticate, CabinetController.getFileVersions);

export default router;
