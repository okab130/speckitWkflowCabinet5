import { Request, Response } from 'express';
import { body, param, query } from 'express-validator';
import { getDataSource } from '../config/database';
import { PartnerApprovalService } from '../services/PartnerApprovalService';
import { EndUserApprovalService } from '../services/EndUserApprovalService';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validator';

/**
 * Validation rules for approval
 */
export const approvalValidation = [
  param('id').isUUID().withMessage('Invalid registration ID'),
  query('type')
    .isIn(['partner', 'enduser'])
    .withMessage('Type must be either "partner" or "enduser"'),
];

/**
 * Validation rules for rejection
 */
export const rejectionValidation = [
  param('id').isUUID().withMessage('Invalid registration ID'),
  query('type')
    .isIn(['partner', 'enduser'])
    .withMessage('Type must be either "partner" or "enduser"'),
  body('reason').trim().notEmpty().withMessage('Rejection reason is required'),
];

/**
 * POST /api/users/registrations/:id/approve?type=partner|enduser
 * Approve registration (admin only)
 */
export const approveRegistration = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { type } = req.query;
    const adminUserId = req.user!.userId;

    const dataSource = getDataSource();

    if (type === 'partner') {
      const service = new PartnerApprovalService(dataSource);
      const partner = await service.approveRegistration(id, adminUserId);

      res.json({
        message: 'Partner registration approved successfully',
        data: {
          partnerId: partner.id,
          partnerCode: partner.code,
          companyName: partner.name,
          approvedAt: partner.approvedAt,
        },
      });
    } else if (type === 'enduser') {
      const service = new EndUserApprovalService(dataSource);
      const user = await service.approveRegistration(id, adminUserId);

      res.json({
        message: 'End user registration approved successfully',
        data: {
          userId: user.id,
          email: user.email,
          userType: user.userType,
        },
      });
    } else {
      res.status(400).json({
        error: 'Invalid type parameter',
        message: 'Type must be either "partner" or "enduser"',
      });
    }
  }
);

/**
 * POST /api/users/registrations/:id/reject?type=partner|enduser
 * Reject registration (admin only)
 */
export const rejectRegistration = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { type } = req.query;
    const { reason } = req.body;
    const adminUserId = req.user!.userId;

    const dataSource = getDataSource();

    if (type === 'partner') {
      const service = new PartnerApprovalService(dataSource);
      await service.rejectRegistration(id, adminUserId, reason);

      res.json({
        message: 'Partner registration rejected',
      });
    } else if (type === 'enduser') {
      const service = new EndUserApprovalService(dataSource);
      await service.rejectRegistration(id, adminUserId, reason);

      res.json({
        message: 'End user registration rejected',
      });
    } else {
      res.status(400).json({
        error: 'Invalid type parameter',
        message: 'Type must be either "partner" or "enduser"',
      });
    }
  }
);

// Export controller with validation
export const RegistrationApprovalController = {
  approveRegistration: [validate(approvalValidation), approveRegistration],
  rejectRegistration: [validate(rejectionValidation), rejectRegistration],
};
