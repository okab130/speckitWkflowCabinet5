import { AppDataSource } from '../config/database';
import { WorkflowApplication, ApplicationStatus } from '../models/WorkflowApplication';
import { WorkflowRouteService } from './WorkflowRouteService';
import { RoleService } from './RoleService';

export class WorkflowStatusService {
  private applicationRepository = AppDataSource.getRepository(WorkflowApplication);
  private routeService = new WorkflowRouteService();
  private roleService = new RoleService();

  /**
   * Get applications pending for a specific role
   */
  async getApplicationsByRole(
    roleId: string,
    filters?: {
      page?: number;
      limit?: number;
      applicationType?: string;
      status?: ApplicationStatus;
    }
  ): Promise<{ applications: WorkflowApplication[]; total: number }> {
    const queryBuilder = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.route', 'route')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.partner', 'partner');

    // Find applications where the current node is assigned to this role
    const routes = await this.routeService.getAllRoutes();
    const applicableApplicationIds: string[] = [];

    for (const route of routes) {
      const currentRoleId = this.routeService.getRoleIdForNode(route, 1);
      if (currentRoleId === roleId) {
        // This role handles some node in this route
        // We need to find applications at nodes for this role
        const apps = await this.applicationRepository.find({
          where: { route_id: route.id },
          relations: ['route'],
        });

        for (const app of apps) {
          const appRoleId = this.routeService.getRoleIdForNode(route, app.current_node);
          if (appRoleId === roleId && app.status !== ApplicationStatus.COMPLETED && app.status !== ApplicationStatus.REJECTED && app.status !== ApplicationStatus.CANCELLED) {
            applicableApplicationIds.push(app.id);
          }
        }
      }
    }

    if (applicableApplicationIds.length > 0) {
      queryBuilder.andWhere('application.id IN (:...ids)', { ids: applicableApplicationIds });
    } else {
      // No applications for this role
      return { applications: [], total: 0 };
    }

    if (filters?.applicationType) {
      queryBuilder.andWhere('application.application_type = :applicationType', {
        applicationType: filters.applicationType,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('application.status = :status', { status: filters.status });
    }

    const total = await queryBuilder.getCount();

    queryBuilder.orderBy('application.submitted_at', 'DESC');

    if (filters?.page && filters?.limit) {
      queryBuilder.skip((filters.page - 1) * filters.limit).take(filters.limit);
    }

    const applications = await queryBuilder.getMany();

    return { applications, total };
  }

  /**
   * Get applications for a specific partner
   */
  async getApplicationsByPartner(
    partnerId: string,
    filters?: {
      page?: number;
      limit?: number;
      applicationType?: string;
      status?: ApplicationStatus;
    }
  ): Promise<{ applications: WorkflowApplication[]; total: number }> {
    const queryBuilder = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.route', 'route')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.partner', 'partner')
      .where('application.partner_id = :partnerId', { partnerId });

    if (filters?.applicationType) {
      queryBuilder.andWhere('application.application_type = :applicationType', {
        applicationType: filters.applicationType,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('application.status = :status', { status: filters.status });
    }

    const total = await queryBuilder.getCount();

    queryBuilder.orderBy('application.submitted_at', 'DESC');

    if (filters?.page && filters?.limit) {
      queryBuilder.skip((filters.page - 1) * filters.limit).take(filters.limit);
    }

    const applications = await queryBuilder.getMany();

    return { applications, total };
  }

  /**
   * Check for concurrent access (another user processing the same application)
   */
  async checkConcurrentAccess(
    applicationId: string,
    currentVersion: number
  ): Promise<{ hasConflict: boolean; currentVersion: number }> {
    const application = await this.applicationRepository.findOne({
      where: { id: applicationId },
    });

    if (!application) {
      throw new Error('Application not found');
    }

    return {
      hasConflict: application.version !== currentVersion,
      currentVersion: application.version,
    };
  }

  /**
   * Get application statistics for a user based on their roles
   */
  async getApplicationStats(userEmail: string): Promise<{
    pending: number;
    reception: number;
    approval: number;
    inProgress: number;
    completed: number;
  }> {
    const userRoles = await this.roleService.getRolesByUser(userEmail);
    const roleIds = userRoles.map((role) => role.id);

    const stats = {
      pending: 0,
      reception: 0,
      approval: 0,
      inProgress: 0,
      completed: 0,
    };

    for (const roleId of roleIds) {
      const { applications } = await this.getApplicationsByRole(roleId);

      for (const app of applications) {
        if (app.status === ApplicationStatus.SUBMITTED) {
          stats.pending++;
        } else if (app.status === ApplicationStatus.RECEPTION_DONE) {
          stats.reception++;
        } else if (app.status === ApplicationStatus.APPROVED) {
          stats.approval++;
        } else if (app.status === ApplicationStatus.WORK_STARTED) {
          stats.inProgress++;
        } else if (app.status === ApplicationStatus.COMPLETED) {
          stats.completed++;
        }
      }
    }

    return stats;
  }
}
