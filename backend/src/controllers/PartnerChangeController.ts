import { Request, Response } from 'express';
import { body } from 'express-validator';
import { PartnerChangeService } from '../services/PartnerChangeService';
import { AppDataSource } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';

/**
 * Validation rules for partner change requests
 */
export const submitPartnerChangeValidation = [
  body('partnerId').trim().notEmpty().withMessage('Partner ID is required').isUUID(),
  body('changeType')
    .notEmpty()
    .withMessage('Change type is required')
    .isIn([
      'CONTACT_UPDATE',
      'PAYMENT_METHOD_CHANGE',
      'SERVICE_TIER_CHANGE',
      'COMPANY_INFO_UPDATE',
      'ADDRESS_CHANGE',
    ])
    .withMessage('Invalid change type'),
  body('changeData')
    .notEmpty()
    .withMessage('Change data is required')
    .isObject()
    .withMessage('Change data must be an object'),
];

/**
 * PartnerChangeController
 * Handles partner-initiated change requests with validation and submission
 */
export class PartnerChangeController {
  /**
   * POST /api/users/partner/change-request
   * Submit a partner change request
   */
  static submitChangeRequest = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { partnerId, changeType, changeData } = req.body;
      const requestedBy = req.user?.id;

      if (!requestedBy) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const service = new PartnerChangeService(AppDataSource);
      const changeRequest = await service.submitChangeRequest(
        partnerId,
        requestedBy,
        changeType,
        changeData
      );

      res.status(201).json({
        message: 'Partner change request submitted successfully',
        data: {
          id: changeRequest.id,
          partnerId: changeRequest.partnerId,
          changeType: changeRequest.changeType,
          status: changeRequest.status,
          requestedAt: changeRequest.requestedAt,
          requestedBy: changeRequest.requestedBy,
        },
      });
    }
  );

  /**
   * GET /api/users/pending-changes?type=partner
   * Get all pending partner change requests
   */
  static getPendingChanges = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { status = 'PENDING', limit = '20', offset = '0' } = req.query;

      const service = new PartnerChangeService(AppDataSource);
      const statusStr = (Array.isArray(status) ? status[0] : status) as string;
      const { data, total } = await service.getPendingChangeRequests(
        statusStr,
        parseInt(offset as string),
        parseInt(limit as string)
      );

      res.status(200).json({
        message: 'Pending partner change requests retrieved successfully',
        data,
        pagination: {
          offset: parseInt(offset as string),
          limit: parseInt(limit as string),
          total,
        },
      });
    }
  );

  /**
   * GET /api/users/partner/:partnerId/changes
   * Get change history for a specific partner
   */
  static getChangeHistory = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { partnerId } = req.params;
      const { limit = '50', offset = '0' } = req.query;

      const service = new PartnerChangeService(AppDataSource);
      const { data, total } = await service.getChangeHistory(
        partnerId,
        parseInt(offset as string),
        parseInt(limit as string)
      );

      res.status(200).json({
        message: 'Partner change history retrieved successfully',
        data,
        pagination: {
          offset: parseInt(offset as string),
          limit: parseInt(limit as string),
          total,
        },
      });
    }
  );
}
