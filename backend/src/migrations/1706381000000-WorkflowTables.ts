import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

/**
 * Migration: Workflow Tables
 * Creates roles, role_members, workflow_routes, workflow_applications, workflow_history, and workflow_attachments tables
 */
export class WorkflowTables1706381000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create roles table
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            isUnique: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'is_system',
            type: 'boolean',
            default: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'created_by',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Create role_members table
    await queryRunner.createTable(
      new Table({
        name: 'role_members',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'role_id',
            type: 'uuid',
          },
          {
            name: 'user_email',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'assigned_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'assigned_by',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Create workflow_routes table
    await queryRunner.createTable(
      new Table({
        name: 'workflow_routes',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '200',
          },
          {
            name: 'application_type',
            type: 'enum',
            enum: ['work', 'construction'],
          },
          {
            name: 'node_config',
            type: 'jsonb',
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'created_by',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Create workflow_applications table
    await queryRunner.createTable(
      new Table({
        name: 'workflow_applications',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'route_id',
            type: 'uuid',
          },
          {
            name: 'application_type',
            type: 'enum',
            enum: ['work', 'construction'],
          },
          {
            name: 'applicant_id',
            type: 'uuid',
          },
          {
            name: 'partner_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'application_data',
            type: 'jsonb',
          },
          {
            name: 'current_node',
            type: 'integer',
            default: 1,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['submitted', 'reception_done', 'approved', 'work_started', 'completed', 'rejected', 'cancelled'],
            default: "'submitted'",
          },
          {
            name: 'version',
            type: 'integer',
            default: 1,
          },
          {
            name: 'submitted_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true
    );

    // Create workflow_history table
    await queryRunner.createTable(
      new Table({
        name: 'workflow_history',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'application_id',
            type: 'uuid',
          },
          {
            name: 'node_name',
            type: 'varchar',
            length: '200',
          },
          {
            name: 'action',
            type: 'enum',
            enum: ['approve', 'reject', 'done', 'cancel'],
          },
          {
            name: 'actor_id',
            type: 'uuid',
          },
          {
            name: 'comment',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'performed_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true
    );

    // Create workflow_attachments table
    await queryRunner.createTable(
      new Table({
        name: 'workflow_attachments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'application_id',
            type: 'uuid',
          },
          {
            name: 'file_id',
            type: 'uuid',
          },
        ],
      }),
      true
    );

    // Add foreign keys
    await queryRunner.createForeignKeys('roles', [
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    ]);

    await queryRunner.createForeignKeys('role_members', [
      new TableForeignKey({
        columnNames: ['role_id'],
        referencedTableName: 'roles',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['user_email'],
        referencedTableName: 'users',
        referencedColumnNames: ['email'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['assigned_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    ]);

    await queryRunner.createForeignKeys('workflow_routes', [
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    ]);

    await queryRunner.createForeignKeys('workflow_applications', [
      new TableForeignKey({
        columnNames: ['route_id'],
        referencedTableName: 'workflow_routes',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['applicant_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['partner_id'],
        referencedTableName: 'partners',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    ]);

    await queryRunner.createForeignKeys('workflow_history', [
      new TableForeignKey({
        columnNames: ['application_id'],
        referencedTableName: 'workflow_applications',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['actor_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    ]);

    await queryRunner.createForeignKeys('workflow_attachments', [
      new TableForeignKey({
        columnNames: ['application_id'],
        referencedTableName: 'workflow_applications',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
      new TableForeignKey({
        columnNames: ['file_id'],
        referencedTableName: 'cabinet_files',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    ]);

    // Add indexes
    await queryRunner.createIndex(
      'roles',
      new TableIndex({
        name: 'IDX_roles_name',
        columnNames: ['name'],
        isUnique: true,
      })
    );

    await queryRunner.createIndex(
      'role_members',
      new TableIndex({
        name: 'IDX_role_members_role_user',
        columnNames: ['role_id', 'user_email'],
        isUnique: true,
      })
    );

    await queryRunner.createIndex(
      'role_members',
      new TableIndex({
        name: 'IDX_role_members_user_email',
        columnNames: ['user_email'],
      })
    );

    await queryRunner.createIndex(
      'workflow_applications',
      new TableIndex({
        name: 'IDX_workflow_applications_status_submitted',
        columnNames: ['status', 'submitted_at'],
      })
    );

    await queryRunner.createIndex(
      'workflow_applications',
      new TableIndex({
        name: 'IDX_workflow_applications_applicant_submitted',
        columnNames: ['applicant_id', 'submitted_at'],
      })
    );

    await queryRunner.createIndex(
      'workflow_applications',
      new TableIndex({
        name: 'IDX_workflow_applications_partner_status',
        columnNames: ['partner_id', 'status'],
      })
    );

    await queryRunner.createIndex(
      'workflow_history',
      new TableIndex({
        name: 'IDX_workflow_history_application_performed',
        columnNames: ['application_id', 'performed_at'],
      })
    );

    await queryRunner.createIndex(
      'workflow_attachments',
      new TableIndex({
        name: 'IDX_workflow_attachments_application_file',
        columnNames: ['application_id', 'file_id'],
        isUnique: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys
    const workflowAttachmentsTable = await queryRunner.getTable('workflow_attachments');
    const workflowHistoryTable = await queryRunner.getTable('workflow_history');
    const workflowApplicationsTable = await queryRunner.getTable('workflow_applications');
    const workflowRoutesTable = await queryRunner.getTable('workflow_routes');
    const roleMembersTable = await queryRunner.getTable('role_members');
    const rolesTable = await queryRunner.getTable('roles');

    if (workflowAttachmentsTable) {
      const foreignKeys = workflowAttachmentsTable.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('workflow_attachments', foreignKey);
      }
    }

    if (workflowHistoryTable) {
      const foreignKeys = workflowHistoryTable.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('workflow_history', foreignKey);
      }
    }

    if (workflowApplicationsTable) {
      const foreignKeys = workflowApplicationsTable.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('workflow_applications', foreignKey);
      }
    }

    if (workflowRoutesTable) {
      const foreignKeys = workflowRoutesTable.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('workflow_routes', foreignKey);
      }
    }

    if (roleMembersTable) {
      const foreignKeys = roleMembersTable.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('role_members', foreignKey);
      }
    }

    if (rolesTable) {
      const foreignKeys = rolesTable.foreignKeys;
      for (const foreignKey of foreignKeys) {
        await queryRunner.dropForeignKey('roles', foreignKey);
      }
    }

    // Drop tables
    await queryRunner.dropTable('workflow_attachments');
    await queryRunner.dropTable('workflow_history');
    await queryRunner.dropTable('workflow_applications');
    await queryRunner.dropTable('workflow_routes');
    await queryRunner.dropTable('role_members');
    await queryRunner.dropTable('roles');
  }
}
