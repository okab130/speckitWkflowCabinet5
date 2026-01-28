import { AppDataSource } from '../config/database';
import { WorkflowRoute, ApplicationType } from '../models/WorkflowRoute';

export class WorkflowRouteService {
  private routeRepository = AppDataSource.getRepository(WorkflowRoute);

  /**
   * Get workflow route by application type
   */
  async getRouteByApplicationType(applicationType: ApplicationType): Promise<WorkflowRoute> {
    const route = await this.routeRepository.findOne({
      where: { application_type: applicationType, is_active: true },
    });

    if (!route) {
      throw new Error(`No active workflow route found for application type: ${applicationType}`);
    }

    return route;
  }

  /**
   * Get next node in workflow
   */
  getNextNode(route: WorkflowRoute, currentNode: number): number | null {
    const nodes = route.node_config.nodes;
    const currentIndex = nodes.findIndex((node) => node.step === currentNode);

    if (currentIndex === -1) {
      throw new Error(`Current node ${currentNode} not found in route`);
    }

    // Find next node with a role assigned (skip nodes without roles)
    for (let i = currentIndex + 1; i < nodes.length; i++) {
      if (nodes[i].role_id !== null) {
        return nodes[i].step;
      }
    }

    // No more nodes with roles, workflow is complete
    return null;
  }

  /**
   * Check if node has assigned role
   */
  hasAssignedRole(route: WorkflowRoute, nodeStep: number): boolean {
    const node = route.node_config.nodes.find((n) => n.step === nodeStep);
    return node ? node.role_id !== null : false;
  }

  /**
   * Get node by step
   */
  getNodeByStep(route: WorkflowRoute, nodeStep: number) {
    return route.node_config.nodes.find((n) => n.step === nodeStep);
  }

  /**
   * Get role ID for a node
   */
  getRoleIdForNode(route: WorkflowRoute, nodeStep: number): string | null {
    const node = this.getNodeByStep(route, nodeStep);
    return node ? node.role_id : null;
  }

  /**
   * Get all routes
   */
  async getAllRoutes(): Promise<WorkflowRoute[]> {
    return await this.routeRepository.find();
  }

  /**
   * Get route by ID
   */
  async getRouteById(routeId: string): Promise<WorkflowRoute | null> {
    return await this.routeRepository.findOne({ where: { id: routeId } });
  }
}
