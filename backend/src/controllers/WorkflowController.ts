import { Request, Response } from 'express';
import { body, param } from 'express-validator';
import { WorkflowApplicationService } from '../services/WorkflowApplicationService';
import { WorkflowApprovalService } from '../services/WorkflowApprovalService';
import { WorkflowStatusService } from '../services/WorkflowStatusService';
import { ConcurrentAccessService } from '../services/ConcurrentAccessService';
import { asyncHandler } from '../middleware/errorHandler';
import { ApplicationType } from '../models/WorkflowRoute';
import { ApplicationStatus } from '../models/WorkflowApplication';
import { WorkflowAction } from '../models/WorkflowHistory';

const applicationService = new WorkflowApplicationService();
const approvalService = new WorkflowApprovalService();
const statusService = new WorkflowStatusService();
const concurrentService = ConcurrentAccessService.getInstance();

/**
 * Validation rules for application submission
 */
export const submitApplicationValidation = [
  body('applicationType').isIn(['work', 'construction']).withMessage('Invalid application type'),
  body('applicationData').isObject().withMessage('Application data is required'),
  body('applicationData.application_date').notEmpty().withMessage('Application date is required'),
  body('applicationData.applicant_company').notEmpty().withMessage('Applicant company is required'),
  body('applicationData.applicant_name').notEmpty().withMessage('Applicant name is required'),
  body('applicationData.phone_number').notEmpty().withMessage('Phone number is required'),
  body('applicationData.work_type').notEmpty().withMessage('Work type is required'),
  body('applicationData.work_name').notEmpty().withMessage('Work name is required'),
  body('applicationData.work_target').notEmpty().withMessage('Work target is required'),
  body('applicationData.work_schedule_start').notEmpty().withMessage('Work schedule start is required'),
  body('applicationData.work_schedule_end').notEmpty().withMessage('Work schedule end is required'),
  body('applicationData.work_location').notEmpty().withMessage('Work location is required'),
  body('applicationData.workers').notEmpty().withMessage('Workers information is required'),
  body('applicationData.work_supervisor').notEmpty().withMessage('Work supervisor is required'),
  body('applicationData.work_content').notEmpty().withMessage('Work content is required'),
  body('applicationData.contact_person').notEmpty().withMessage('Contact person is required'),
  body('applicationData.contact_phone').notEmpty().withMessage('Contact phone is required'),
];

/**
 * Validation rules for approval/rejection
 */
export const processApplicationValidation = [
  param('id').isUUID().withMessage('Invalid application ID'),
  body('action').isIn(['approve', 'reject', 'done', 'cancel']).withMessage('Invalid action'),
  body('comment').optional().isString(),
];

/**
 * POST /api/workflow/applications
 * Submit a new workflow application
 */
export const submitApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { applicationType, applicationData } = req.body;
    const applicantId = req.user!.id;
    const partnerId = req.user!.partnerId;

    // Handle file attachments if present
    const attachments = req.files as Express.Multer.File[] | undefined;

    const application = await applicationService.submitApplication({
      applicationType: applicationType as ApplicationType,
      applicantId,
      partnerId,
      applicationData,
      attachments,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application,
    });
  }
);

/**
 * GET /api/workflow/applications
 * Get workflow applications with filters
 */
export const getApplications = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { status, applicationType, page = '1', limit = '20' } = req.query;
    const partnerId = req.user!.partnerId;

    let result;

    // If user is a partner, show only their applications
    if (partnerId) {
      result = await statusService.getApplicationsByPartner(partnerId, {
        status: status as ApplicationStatus | undefined,
        applicationType: applicationType as string | undefined,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      });
    } else {
      // Internal user - show applications they can process based on their roles
      // For simplicity, we'll get all applications they have access to via their roles
      result = await applicationService.getApplications({
        status: status as ApplicationStatus | undefined,
        applicationType: applicationType as ApplicationType | undefined,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      });
    }

    res.json({
      success: true,
      data: result.applications,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total: result.total,
        pages: Math.ceil(result.total / parseInt(limit as string)),
      },
    });
  }
);

/**
 * GET /api/workflow/applications/:id
 * Get application details by ID
 */
export const getApplicationById = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const userEmail = req.user!.email;

    const application = await applicationService.getApplicationById(id);

    if (!application) {
      res.status(404).json({
        success: false,
        message: 'Application not found',
      });
      return;
    }

    // Register user access for concurrent notification
    concurrentService.registerUserAccess(id, userEmail);

    res.json({
      success: true,
      data: application,
    });
  }
);

/**
 * POST /api/workflow/applications/:id/process
 * Process an application (approve/reject/done/cancel)
 */
export const processApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { action, comment } = req.body;
    const actorId = req.user!.id;
    const actorEmail = req.user!.email;

    try {
      const application = await approvalService.processApplication({
        applicationId: id,
        actorId,
        action: action as WorkflowAction,
        comment,
      });

      // Notify concurrent access
      concurrentService.notifyApplicationProcessed(id, actorEmail, action);

      // Unregister user access
      concurrentService.unregisterUserAccess(id, actorEmail);

      res.json({
        success: true,
        message: `Application ${action}d successfully`,
        data: application,
      });
    } catch (error: any) {
      // Handle concurrent update error
      if (error.message.includes('processed by another user')) {
        res.status(409).json({
          success: false,
          message: error.message,
        });
        return;
      }
      throw error;
    }
  }
);

/**
 * POST /api/workflow/applications/:id/approve
 * Approve an application
 */
export const approveApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { comment } = req.body;
    const actorId = req.user!.id;
    const actorEmail = req.user!.email;

    const application = await approvalService.processApplication({
      applicationId: id,
      actorId,
      action: WorkflowAction.APPROVE,
      comment,
    });

    concurrentService.notifyApplicationProcessed(id, actorEmail, 'approve');
    concurrentService.unregisterUserAccess(id, actorEmail);

    res.json({
      success: true,
      message: 'Application approved successfully',
      data: application,
    });
  }
);

/**
 * POST /api/workflow/applications/:id/reject
 * Reject an application
 */
export const rejectApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { reason } = req.body;
    const actorId = req.user!.id;
    const actorEmail = req.user!.email;

    if (!reason) {
      res.status(400).json({
        success: false,
        message: 'Rejection reason is required',
      });
      return;
    }

    const application = await approvalService.rejectApplication(id, actorId, reason);

    concurrentService.notifyApplicationProcessed(id, actorEmail, 'reject');
    concurrentService.unregisterUserAccess(id, actorEmail);

    res.json({
      success: true,
      message: 'Application rejected successfully',
      data: application,
    });
  }
);

/**
 * POST /api/workflow/applications/:id/complete
 * Mark work as completed
 */
export const completeApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { comment } = req.body;
    const actorId = req.user!.id;
    const actorEmail = req.user!.email;

    const application = await approvalService.processApplication({
      applicationId: id,
      actorId,
      action: WorkflowAction.DONE,
      comment,
    });

    concurrentService.notifyApplicationProcessed(id, actorEmail, 'complete');
    concurrentService.unregisterUserAccess(id, actorEmail);

    res.json({
      success: true,
      message: 'Work marked as completed',
      data: application,
    });
  }
);

/**
 * POST /api/workflow/applications/:id/cancel
 * Cancel an application
 */
export const cancelApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { reason } = req.body;
    const actorId = req.user!.id;
    const actorEmail = req.user!.email;

    const application = await approvalService.cancelApplication(id, actorId, reason);

    concurrentService.notifyApplicationProcessed(id, actorEmail, 'cancel');
    concurrentService.unregisterUserAccess(id, actorEmail);

    res.json({
      success: true,
      message: 'Application cancelled successfully',
      data: application,
    });
  }
);

/**
 * GET /api/workflow/stats
 * Get workflow statistics for current user
 */
export const getWorkflowStats = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userEmail = req.user!.email;

    const stats = await statusService.getApplicationStats(userEmail);

    res.json({
      success: true,
      data: stats,
    });
  }
);

/**
 * GET /api/workflow/concurrent-check/:id
 * Check for concurrent access on an application
 */
export const checkConcurrentAccess = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { version } = req.query;

    if (!version) {
      res.status(400).json({
        success: false,
        message: 'Version parameter is required',
      });
      return;
    }

    const result = await statusService.checkConcurrentAccess(id, parseInt(version as string));

    res.json({
      success: true,
      data: result,
    });
  }
);
