import { Request, Response } from 'express';
import { body } from 'express-validator';
import { PartnerChangeApprovalService } from '../services/PartnerChangeApprovalService';
import { EndUserChangeApprovalService } from '../services/EndUserChangeApprovalService';
import { AppDataSource } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';

/**
 * Validation rules for change request approval
 */
export const approveChangeValidation = [
  body('id').trim().notEmpty().withMessage('Change request ID is required').isUUID(),
];

/**
 * Validation rules for change request rejection
 */
export const rejectChangeValidation = [
  body('id').trim().notEmpty().withMessage('Change request ID is required').isUUID(),
  body('rejectionReason')
    .trim()
    .notEmpty()
    .withMessage('Rejection reason is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Rejection reason must be between 10 and 500 characters'),
];

/**
 * ChangeApprovalController
 * Handles approval and rejection of both partner and end-user change requests
 */
export class ChangeApprovalController {
  /**
   * POST /api/users/changes/:id/approve
   * Approve a change request (partner or end-user)
   */
  static approveChange = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params;
      const processedBy = req.user?.id;

      if (!processedBy) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      // Determine change type from request or by querying database
      // For now, try partner service first, fall back to end-user
      let changeRequest: any;

      try {
        // Try approving as partner change
        const partnerService = new PartnerChangeApprovalService(AppDataSource);
        changeRequest = await partnerService.approveChangeRequest(id, processedBy);
      } catch (partnerError: any) {
        // If not a partner change, try end-user change
        try {
          const endUserService = new EndUserChangeApprovalService(AppDataSource);
          changeRequest = await endUserService.approveChangeRequest(id, processedBy);
        } catch (endUserError: any) {
          // Neither service succeeded
          res.status(404).json({
            error: 'Change request not found',
            details: 'The specified change request does not exist',
          });
          return;
        }
      }

      res.status(200).json({
        message: 'Change request approved successfully',
        data: {
          id: changeRequest.id,
          status: changeRequest.status,
          processedAt: changeRequest.processedAt,
          processedBy: changeRequest.processedBy,
        },
      });
    }
  );

  /**
   * POST /api/users/changes/:id/reject
   * Reject a change request (partner or end-user) with reason
   */
  static rejectChange = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params;
      const { rejectionReason } = req.body;
      const processedBy = req.user?.id;

      if (!processedBy) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      // Determine change type from request or by querying database
      // For now, try partner service first, fall back to end-user
      let changeRequest: any;

      try {
        // Try rejecting as partner change
        const partnerService = new PartnerChangeApprovalService(AppDataSource);
        changeRequest = await partnerService.rejectChangeRequest(
          id,
          processedBy,
          rejectionReason
        );
      } catch (partnerError: any) {
        // If not a partner change, try end-user change
        try {
          const endUserService = new EndUserChangeApprovalService(AppDataSource);
          changeRequest = await endUserService.rejectChangeRequest(
            id,
            processedBy,
            rejectionReason
          );
        } catch (endUserError: any) {
          // Neither service succeeded
          res.status(404).json({
            error: 'Change request not found',
            details: 'The specified change request does not exist',
          });
          return;
        }
      }

      res.status(200).json({
        message: 'Change request rejected successfully',
        data: {
          id: changeRequest.id,
          status: changeRequest.status,
          rejectionReason: changeRequest.rejectionReason,
          processedAt: changeRequest.processedAt,
          processedBy: changeRequest.processedBy,
        },
      });
    }
  );

  /**
   * GET /api/users/changes/:id
   * Get details of a specific change request (partner or end-user)
   */
  static getChangeDetails = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params;

      let changeRequest: any;

      try {
        // Try fetching as partner change
        const partnerService = new PartnerChangeApprovalService(AppDataSource);
        changeRequest = await partnerService.getChangeRequestDetails(id);
      } catch (partnerError: any) {
        // If not found, try end-user change
        try {
          const endUserService = new EndUserChangeApprovalService(AppDataSource);
          changeRequest = await endUserService.getChangeRequestDetails(id);
        } catch (endUserError: any) {
          // Neither service found the request
          res.status(404).json({
            error: 'Change request not found',
            details: 'The specified change request does not exist',
          });
          return;
        }
      }

      res.status(200).json({
        message: 'Change request details retrieved successfully',
        data: changeRequest,
      });
    }
  );

  /**
   * POST /api/users/changes/:id/cancel
   * Cancel a pending change request
   */
  static cancelChange = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { id } = req.params;
      const cancelledBy = req.user?.id;

      if (!cancelledBy) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      let changeRequest: any;

      try {
        // Try cancelling as partner change
        const partnerService = new PartnerChangeApprovalService(AppDataSource);
        changeRequest = await partnerService.cancelChangeRequest(id, cancelledBy);
      } catch (partnerError: any) {
        // If not found, try end-user change
        try {
          const endUserService = new EndUserChangeApprovalService(AppDataSource);
          changeRequest = await endUserService.cancelChangeRequest(id, cancelledBy);
        } catch (endUserError: any) {
          // Neither service found the request
          res.status(404).json({
            error: 'Change request not found',
            details: 'The specified change request does not exist',
          });
          return;
        }
      }

      res.status(200).json({
        message: 'Change request cancelled successfully',
        data: {
          id: changeRequest.id,
          status: changeRequest.status,
          cancelledAt: changeRequest.cancelledAt,
          cancelledBy: changeRequest.cancelledBy,
        },
      });
    }
  );
}
