import { AppDataSource } from '../config/database';
import { Role } from '../models/Role';
import { WorkflowRoute, ApplicationType, NodeConfig } from '../models/WorkflowRoute';
import { User } from '../models/User';

/**
 * Seed workflow roles and default routes
 */
export const seedWorkflowRoles = async (): Promise<void> => {
  const roleRepository = AppDataSource.getRepository(Role);
  const routeRepository = AppDataSource.getRepository(WorkflowRoute);
  const userRepository = AppDataSource.getRepository(User);

  try {
    // Get admin user to set as creator
    const adminUser = await userRepository.findOne({
      where: { email: 'admin@example.com' },
    });

    if (!adminUser) {
      console.error('[Seed] Admin user not found. Please run admin seed first.');
      throw new Error('Admin user not found');
    }

    // Define system roles
    const systemRoles = [
      {
        name: 'partner_approver',
        description: '取引先登録承認ロール',
      },
      {
        name: 'enduser_approver',
        description: '一般利用者登録承認ロール',
      },
      {
        name: 'cabinet_operator',
        description: 'キャビネット運用者ロール',
      },
      {
        name: 'reception_role',
        description: 'ワークフロー受付ロール',
      },
      {
        name: 'approval_role',
        description: 'ワークフロー承認ロール',
      },
      {
        name: 'work_start_role',
        description: '作業開始担当ロール',
      },
      {
        name: 'work_end_role',
        description: '作業終了担当ロール',
      },
    ];

    const createdRoles: { [key: string]: Role } = {};

    // Create each role if it doesn't exist
    for (const roleData of systemRoles) {
      let role = await roleRepository.findOne({
        where: { name: roleData.name },
      });

      if (role) {
        console.info(`[Seed] Role '${roleData.name}' already exists, skipping...`);
        createdRoles[roleData.name] = role;
        continue;
      }

      role = new Role();
      role.name = roleData.name;
      role.description = roleData.description;
      role.is_system = true;
      role.created_by = adminUser.id;

      role = await roleRepository.save(role);
      createdRoles[roleData.name] = role;

      console.info(`[Seed] Role created: ${roleData.name}`);
    }

    // Create default workflow routes
    // Work application route
    const workRouteExists = await routeRepository.findOne({
      where: { application_type: ApplicationType.WORK },
    });

    if (!workRouteExists) {
      const workNodeConfig: NodeConfig = {
        nodes: [
          {
            step: 1,
            name: '申請',
            type: 'submit',
            role_id: null, // No role required for submission
            actions: [],
          },
          {
            step: 2,
            name: '受付',
            type: 'reception',
            role_id: createdRoles['reception_role']?.id || null,
            actions: ['approve', 'reject'],
          },
          {
            step: 3,
            name: '承認',
            type: 'approval',
            role_id: createdRoles['approval_role']?.id || null,
            actions: ['approve', 'reject'],
          },
          {
            step: 4,
            name: '作業開始',
            type: 'work_start',
            role_id: createdRoles['work_start_role']?.id || null,
            actions: ['done', 'cancel'],
          },
          {
            step: 5,
            name: '作業終了',
            type: 'work_end',
            role_id: createdRoles['work_end_role']?.id || null,
            actions: ['done'],
          },
        ],
      };

      const workRoute = new WorkflowRoute();
      workRoute.name = '作業申請ルート';
      workRoute.application_type = ApplicationType.WORK;
      workRoute.node_config = workNodeConfig;
      workRoute.is_active = true;
      workRoute.created_by = adminUser.id;

      await routeRepository.save(workRoute);

      console.info('[Seed] Work application route created');
    } else {
      console.info('[Seed] Work application route already exists, skipping...');
    }

    // Construction application route
    const constructionRouteExists = await routeRepository.findOne({
      where: { application_type: ApplicationType.CONSTRUCTION },
    });

    if (!constructionRouteExists) {
      const constructionNodeConfig: NodeConfig = {
        nodes: [
          {
            step: 1,
            name: '申請',
            type: 'submit',
            role_id: null,
            actions: [],
          },
          {
            step: 2,
            name: '受付',
            type: 'reception',
            role_id: createdRoles['reception_role']?.id || null,
            actions: ['approve', 'reject'],
          },
          {
            step: 3,
            name: '承認',
            type: 'approval',
            role_id: createdRoles['approval_role']?.id || null,
            actions: ['approve', 'reject'],
          },
          {
            step: 4,
            name: '作業開始',
            type: 'work_start',
            role_id: createdRoles['work_start_role']?.id || null,
            actions: ['done', 'cancel'],
          },
          {
            step: 5,
            name: '作業終了',
            type: 'work_end',
            role_id: createdRoles['work_end_role']?.id || null,
            actions: ['done'],
          },
        ],
      };

      const constructionRoute = new WorkflowRoute();
      constructionRoute.name = '工事申請ルート';
      constructionRoute.application_type = ApplicationType.CONSTRUCTION;
      constructionRoute.node_config = constructionNodeConfig;
      constructionRoute.is_active = true;
      constructionRoute.created_by = adminUser.id;

      await routeRepository.save(constructionRoute);

      console.info('[Seed] Construction application route created');
    } else {
      console.info('[Seed] Construction application route already exists, skipping...');
    }

    console.info('[Seed] Workflow roles and routes seed completed');
  } catch (error) {
    console.error('[Seed] Error creating workflow roles and routes:', error);
    throw error;
  }
};
