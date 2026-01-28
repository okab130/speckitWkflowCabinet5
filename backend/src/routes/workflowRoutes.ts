import { Router } from 'express';
import multer from 'multer';
import * as WorkflowController from '../controllers/WorkflowController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validator';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max file size
  },
});

/**
 * POST /api/workflow/applications
 * Submit a new workflow application
 * Access: Partners and internal users
 */
router.post(
  '/applications',
  authenticate,
  upload.array('attachments', 10), // Max 10 attachments
  validate(WorkflowController.submitApplicationValidation),
  WorkflowController.submitApplication
);

/**
 * GET /api/workflow/applications
 * Get workflow applications with filters
 * Access: All authenticated users
 */
router.get(
  '/applications',
  authenticate,
  WorkflowController.getApplications
);

/**
 * GET /api/workflow/applications/:id
 * Get application details by ID
 * Access: All authenticated users
 */
router.get(
  '/applications/:id',
  authenticate,
  WorkflowController.getApplicationById
);

/**
 * POST /api/workflow/applications/:id/process
 * Process an application (approve/reject/done/cancel)
 * Access: Internal users with appropriate role
 */
router.post(
  '/applications/:id/process',
  authenticate,
  validate(WorkflowController.processApplicationValidation),
  WorkflowController.processApplication
);

/**
 * POST /api/workflow/applications/:id/approve
 * Approve an application
 * Access: Internal users with appropriate role
 */
router.post(
  '/applications/:id/approve',
  authenticate,
  WorkflowController.approveApplication
);

/**
 * POST /api/workflow/applications/:id/reject
 * Reject an application
 * Access: Internal users with appropriate role
 */
router.post(
  '/applications/:id/reject',
  authenticate,
  WorkflowController.rejectApplication
);

/**
 * POST /api/workflow/applications/:id/complete
 * Mark work as completed
 * Access: Internal users with appropriate role
 */
router.post(
  '/applications/:id/complete',
  authenticate,
  WorkflowController.completeApplication
);

/**
 * POST /api/workflow/applications/:id/cancel
 * Cancel an application
 * Access: Application owner or admin
 */
router.post(
  '/applications/:id/cancel',
  authenticate,
  WorkflowController.cancelApplication
);

/**
 * GET /api/workflow/stats
 * Get workflow statistics for current user
 * Access: All authenticated users
 */
router.get(
  '/stats',
  authenticate,
  WorkflowController.getWorkflowStats
);

/**
 * GET /api/workflow/concurrent-check/:id
 * Check for concurrent access on an application
 * Access: All authenticated users
 */
router.get(
  '/concurrent-check/:id',
  authenticate,
  WorkflowController.checkConcurrentAccess
);

export default router;
