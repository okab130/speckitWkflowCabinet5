import { Router } from 'express';
import { PartnerRegistrationController } from '../controllers/PartnerRegistrationController';
import { EndUserRegistrationController } from '../controllers/EndUserRegistrationController';
import { RegistrationApprovalController } from '../controllers/RegistrationApprovalController';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/authorize';

const router = Router();

/**
 * POST /api/users/register/partner
 * Submit partner registration (public)
 */
router.post('/register/partner', PartnerRegistrationController.submitPartnerRegistration);

/**
 * POST /api/users/register/enduser
 * Submit end user registration (public)
 */
router.post('/register/enduser', EndUserRegistrationController.submitEndUserRegistration);

/**
 * GET /api/users/pending-registrations?type=partner
 * List pending partner registrations (admin only)
 */
router.get(
  '/pending-registrations',
  authenticate,
  requireAdmin,
  async (req, res, next) => {
    const { type } = req.query;

    if (type === 'partner') {
      return PartnerRegistrationController.getPendingPartnerRegistrations(req, res, next);
    } else if (type === 'enduser') {
      return EndUserRegistrationController.getPendingEndUserRegistrations(req, res, next);
    } else {
      res.status(400).json({
        error: 'Invalid type parameter',
        message: 'Type must be either "partner" or "enduser"',
      });
    }
  }
);

/**
 * POST /api/users/registrations/:id/approve?type=partner|enduser
 * Approve registration (admin only)
 */
router.post(
  '/registrations/:id/approve',
  authenticate,
  requireAdmin,
  RegistrationApprovalController.approveRegistration
);

/**
 * POST /api/users/registrations/:id/reject?type=partner|enduser
 * Reject registration (admin only)
 */
router.post(
  '/registrations/:id/reject',
  authenticate,
  requireAdmin,
  RegistrationApprovalController.rejectRegistration
);

export default router;
