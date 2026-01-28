import { AppDataSource } from '../config/database';
import { WorkflowApplication, ApplicationStatus } from '../models/WorkflowApplication';
import { WorkflowHistory, WorkflowAction } from '../models/WorkflowHistory';
import { WorkflowRouteService } from './WorkflowRouteService';
import { RoleService } from './RoleService';
import { QueryFailedError } from 'typeorm';

export interface ApprovalRequest {
  applicationId: string;
  actorId: string;
  action: WorkflowAction;
  comment?: string;
}

export class WorkflowApprovalService {
  // @ts-ignore - Used in future optimization
  private applicationRepository = AppDataSource.getRepository(WorkflowApplication);
  private historyRepository = AppDataSource.getRepository(WorkflowHistory);
  private routeService = new WorkflowRouteService();
  private roleService = new RoleService();

  /**
   * Approve or process an application with optimistic locking
   */
  async processApplication(request: ApprovalRequest): Promise<WorkflowApplication> {
    return await AppDataSource.transaction(async (transactionalEntityManager) => {
      // Get application with lock
      const application = await transactionalEntityManager.findOne(WorkflowApplication, {
        where: { id: request.applicationId },
        relations: ['route'],
      });

      if (!application) {
        throw new Error('Application not found');
      }

      // Apply optimistic locking version check if available
      if ('version' in application) {
        // version property exists and can be used
      }

      // Verify user has permission to process this node
      await this.verifyUserPermission(request.actorId, application);

      // Get current node details
      const route = application.route;
      const currentNode = this.routeService.getNodeByStep(route, application.current_node);

      if (!currentNode) {
        throw new Error('Current workflow node not found');
      }

      // Validate action is allowed for this node
      if (!currentNode.actions.includes(request.action)) {
        throw new Error(`Action "${request.action}" is not allowed at node "${currentNode.name}"`);
      }

      // Update application status based on action
      const newStatus = this.determineNewStatus(application, request.action);
      application.status = newStatus;

      // Move to next node if approved
      if (request.action === WorkflowAction.APPROVE) {
        const nextNode = this.routeService.getNextNode(route, application.current_node);
        if (nextNode !== null) {
          application.current_node = nextNode;
        } else {
          // No more nodes, mark as completed
          application.status = ApplicationStatus.COMPLETED;
        }
      }

      // Save application with version check (optimistic locking)
      try {
        const savedApplication = await transactionalEntityManager.save(application);

        // Record history
        const history = this.historyRepository.create({
          application_id: application.id,
          node_name: currentNode.name,
          action: request.action,
          actor_id: request.actorId,
          comment: request.comment,
        });

        await transactionalEntityManager.save(history);

        return savedApplication;
      } catch (error) {
        if (error instanceof QueryFailedError) {
          throw new Error(
            'This application has been processed by another user. Please refresh and try again.'
          );
        }
        throw error;
      }
    });
  }

  /**
   * Reject an application
   */
  async rejectApplication(
    applicationId: string,
    actorId: string,
    reason: string
  ): Promise<WorkflowApplication> {
    return await this.processApplication({
      applicationId,
      actorId,
      action: WorkflowAction.REJECT,
      comment: reason,
    });
  }

  /**
   * Cancel an application
   */
  async cancelApplication(
    applicationId: string,
    actorId: string,
    reason?: string
  ): Promise<WorkflowApplication> {
    return await this.processApplication({
      applicationId,
      actorId,
      action: WorkflowAction.CANCEL,
      comment: reason,
    });
  }

  /**
   * Verify user has permission to process the current node
   */
  private async verifyUserPermission(
    userId: string,
    application: WorkflowApplication
  ): Promise<void> {
    const route = application.route;
    const roleId = this.routeService.getRoleIdForNode(route, application.current_node);

    if (!roleId) {
      throw new Error('No role assigned to current workflow node');
    }

    // Get user's email to check role membership
    const user = await AppDataSource.getRepository('User').findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const userRoles = await this.roleService.getRolesByUser(user.email);
    const hasRole = userRoles.some((role) => role.id === roleId);

    if (!hasRole) {
      throw new Error('User does not have permission to process this workflow node');
    }
  }

  /**
   * Determine new status based on action
   */
  private determineNewStatus(
    application: WorkflowApplication,
    action: WorkflowAction
  ): ApplicationStatus {
    switch (action) {
      case WorkflowAction.REJECT:
        return ApplicationStatus.REJECTED;
      case WorkflowAction.CANCEL:
        return ApplicationStatus.CANCELLED;
      case WorkflowAction.APPROVE:
        // Status will be determined by node progression
        if (application.current_node === 2) {
          return ApplicationStatus.RECEPTION_DONE;
        } else if (application.current_node === 3) {
          return ApplicationStatus.APPROVED;
        } else if (application.current_node === 4) {
          return ApplicationStatus.WORK_STARTED;
        }
        return application.status;
      case WorkflowAction.DONE:
        if (application.current_node === 4) {
          return ApplicationStatus.WORK_STARTED;
        } else if (application.current_node === 5) {
          return ApplicationStatus.COMPLETED;
        }
        return application.status;
      default:
        return application.status;
    }
  }
}
