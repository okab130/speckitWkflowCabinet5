import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/authorize';
import { validate } from '../middleware/validator';

import {
  PartnerChangeController,
  submitPartnerChangeValidation,
} from '../controllers/PartnerChangeController';

import {
  EndUserChangeController,
  submitEndUserChangeValidation,
} from '../controllers/EndUserChangeController';

import {
  ChangeApprovalController,
  rejectChangeValidation,
} from '../controllers/ChangeApprovalController';

const router = Router();

/**
 * ============================================
 * PARTNER CHANGE ROUTES
 * ============================================
 */

/**
 * POST /api/changes/partner/change-request
 * Submit a partner change request
 * Auth: Required (Partner)
 * Validation: Company info, contact, payment method changes
 */
router.post(
  '/partner/change-request',
  authenticate,
  validate(submitPartnerChangeValidation),
  PartnerChangeController.submitChangeRequest
);

/**
 * GET /api/changes/pending-changes?type=partner
 * Get all pending partner change requests
 * Auth: Required (Admin/Internal)
 * Query: status (PENDING, APPROVED, REJECTED), limit, offset
 */
router.get(
  '/pending-changes',
  authenticate,
  requireAdmin,
  PartnerChangeController.getPendingChanges
);

/**
 * GET /api/changes/partner/:partnerId/changes
 * Get change history for a specific partner
 * Auth: Required (Admin/Internal or Partner owner)
 */
router.get(
  '/partner/:partnerId/changes',
  authenticate,
  PartnerChangeController.getChangeHistory
);

/**
 * ============================================
 * END USER CHANGE ROUTES
 * ============================================
 */

/**
 * POST /api/changes/enduser/change-request
 * Submit an end user change request
 * Auth: Required (End User)
 * Validation: Profile, contact, notification preferences, data export
 */
router.post(
  '/enduser/change-request',
  authenticate,
  validate(submitEndUserChangeValidation),
  EndUserChangeController.submitChangeRequest
);

/**
 * GET /api/changes/pending-changes?type=enduser
 * Get all pending end user change requests
 * Auth: Required (Admin/Internal)
 * Query: status (PENDING, APPROVED, REJECTED), limit, offset
 */
router.get(
  '/enduser/pending-changes',
  authenticate,
  requireAdmin,
  EndUserChangeController.getPendingChanges
);

/**
 * GET /api/changes/enduser/:endUserId/changes
 * Get change history for a specific end user
 * Auth: Required (Admin/Internal or End User owner)
 */
router.get(
  '/enduser/:endUserId/changes',
  authenticate,
  EndUserChangeController.getChangeHistory
);

/**
 * ============================================
 * CHANGE APPROVAL ROUTES
 * ============================================
 */

/**
 * POST /api/changes/:id/approve
 * Approve a change request (partner or end-user)
 * Auth: Required (Admin only)
 * Body: id (required, validated)
 */
router.post(
  '/:id/approve',
  authenticate,
  requireAdmin,
  ChangeApprovalController.approveChange
);

/**
 * POST /api/changes/:id/reject
 * Reject a change request with reason
 * Auth: Required (Admin only)
 * Body: id, rejectionReason (10-500 chars)
 */
router.post(
  '/:id/reject',
  authenticate,
  requireAdmin,
  validate(rejectChangeValidation),
  ChangeApprovalController.rejectChange
);

/**
 * GET /api/changes/:id
 * Get details of a specific change request
 * Auth: Required (Admin or request initiator)
 */
router.get(
  '/:id',
  authenticate,
  ChangeApprovalController.getChangeDetails
);

/**
 * POST /api/changes/:id/cancel
 * Cancel a pending change request
 * Auth: Required (Admin or request initiator)
 * Only works on PENDING requests
 */
router.post(
  '/:id/cancel',
  authenticate,
  ChangeApprovalController.cancelChange
);

export default router;
