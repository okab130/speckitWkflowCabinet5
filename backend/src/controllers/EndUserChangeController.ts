import { Request, Response } from 'express';
import { body } from 'express-validator';
import { EndUserChangeService } from '../services/EndUserChangeService';
import { AppDataSource } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';

/**
 * Validation rules for end user change requests
 */
export const submitEndUserChangeValidation = [
  body('endUserId').trim().notEmpty().withMessage('End User ID is required').isUUID(),
  body('changeType')
    .notEmpty()
    .withMessage('Change type is required')
    .isIn([
      'PROFILE_UPDATE',
      'CONTACT_CHANGE',
      'ADDRESS_CHANGE',
      'NOTIFICATION_PREFERENCES',
      'ACCOUNT_SETTINGS',
      'DATA_EXPORT_REQUEST',
    ])
    .withMessage('Invalid change type'),
  body('changeData')
    .notEmpty()
    .withMessage('Change data is required')
    .isObject()
    .withMessage('Change data must be an object'),
];

/**
 * EndUserChangeController
 * Handles end-user-initiated change requests with validation and submission
 */
export class EndUserChangeController {
  /**
   * POST /api/users/enduser/change-request
   * Submit an end user change request
   */
  static submitChangeRequest = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { endUserId, changeType, changeData } = req.body;
      const requestedBy = req.user?.id;

      if (!requestedBy) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const service = new EndUserChangeService(AppDataSource);
      const changeRequest = await service.submitChangeRequest(
        endUserId,
        requestedBy,
        changeType,
        changeData
      );

      res.status(201).json({
        message: 'End user change request submitted successfully',
        data: {
          id: changeRequest.id,
          userId: changeRequest.userId,
          status: changeRequest.status,
          requestedAt: changeRequest.requestedAt,
          requestedBy: changeRequest.requestedBy,
        },
      });
    }
  );

  /**
   * GET /api/users/pending-changes?type=enduser
   * Get all pending end user change requests
   */
  static getPendingChanges = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { status = 'PENDING', limit = '20', offset = '0' } = req.query;

      const service = new EndUserChangeService(AppDataSource);
      const statusStr = (Array.isArray(status) ? status[0] : status) as string;
      const { data, total } = await service.getPendingChangeRequests(
        statusStr,
        parseInt(offset as string),
        parseInt(limit as string)
      );

      res.status(200).json({
        message: 'Pending end user change requests retrieved successfully',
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
   * GET /api/users/enduser/:endUserId/changes
   * Get change history for a specific end user
   */
  static getChangeHistory = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { endUserId } = req.params;
      const { limit = '50', offset = '0' } = req.query;

      const service = new EndUserChangeService(AppDataSource);
      const { data, total } = await service.getChangeHistory(
        endUserId,
        parseInt(offset as string),
        parseInt(limit as string)
      );

      res.status(200).json({
        message: 'End user change history retrieved successfully',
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
