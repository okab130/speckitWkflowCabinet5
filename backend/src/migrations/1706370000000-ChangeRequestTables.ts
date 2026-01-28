import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class ChangeRequestTables1706370000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types
    await queryRunner.query(`
      CREATE TYPE partner_change_type AS ENUM ('info_update', 'contact_add', 'contact_update', 'contact_delete')
    `);

    await queryRunner.query(`
      CREATE TYPE change_request_status AS ENUM ('pending', 'approved', 'rejected')
    `);

    // Create partner_change_requests table
    await queryRunner.createTable(
      new Table({
        name: 'partner_change_requests',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'partner_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'change_type',
            type: 'enum',
            enum: ['info_update', 'contact_add', 'contact_update', 'contact_delete'],
            enumName: 'partner_change_type',
            isNullable: false,
          },
          {
            name: 'change_data',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'approved', 'rejected'],
            enumName: 'change_request_status',
            default: "'pending'",
            isNullable: false,
          },
          {
            name: 'rejection_reason',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'requested_by',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'requested_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'processed_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'processed_by',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Add foreign keys for partner_change_requests
    await queryRunner.createForeignKey(
      'partner_change_requests',
      new TableForeignKey({
        columnNames: ['partner_id'],
        referencedTableName: 'partners',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'fk_partner_change_requests_partner_id',
      })
    );

    await queryRunner.createForeignKey(
      'partner_change_requests',
      new TableForeignKey({
        columnNames: ['requested_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
        name: 'fk_partner_change_requests_requested_by',
      })
    );

    await queryRunner.createForeignKey(
      'partner_change_requests',
      new TableForeignKey({
        columnNames: ['processed_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        name: 'fk_partner_change_requests_processed_by',
      })
    );

    // Add indexes for partner_change_requests
    await queryRunner.createIndex(
      'partner_change_requests',
      new TableIndex({
        name: 'idx_partner_change_requests_partner_id',
        columnNames: ['partner_id'],
      })
    );

    await queryRunner.createIndex(
      'partner_change_requests',
      new TableIndex({
        name: 'idx_partner_change_requests_status',
        columnNames: ['status'],
      })
    );

    await queryRunner.createIndex(
      'partner_change_requests',
      new TableIndex({
        name: 'idx_partner_change_requests_requested_by',
        columnNames: ['requested_by'],
      })
    );

    await queryRunner.createIndex(
      'partner_change_requests',
      new TableIndex({
        name: 'idx_partner_change_requests_requested_at',
        columnNames: ['requested_at'],
      })
    );

    await queryRunner.createIndex(
      'partner_change_requests',
      new TableIndex({
        name: 'idx_partner_change_requests_partner_status',
        columnNames: ['partner_id', 'status'],
      })
    );

    // Create enduser_change_requests table
    await queryRunner.createTable(
      new Table({
        name: 'enduser_change_requests',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'change_data',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'approved', 'rejected'],
            enumName: 'change_request_status',
            default: "'pending'",
            isNullable: false,
          },
          {
            name: 'rejection_reason',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'requested_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'processed_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'processed_by',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Add foreign keys for enduser_change_requests
    await queryRunner.createForeignKey(
      'enduser_change_requests',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'fk_enduser_change_requests_user_id',
      })
    );

    await queryRunner.createForeignKey(
      'enduser_change_requests',
      new TableForeignKey({
        columnNames: ['processed_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        name: 'fk_enduser_change_requests_processed_by',
      })
    );

    // Add indexes for enduser_change_requests
    await queryRunner.createIndex(
      'enduser_change_requests',
      new TableIndex({
        name: 'idx_enduser_change_requests_user_id',
        columnNames: ['user_id'],
      })
    );

    await queryRunner.createIndex(
      'enduser_change_requests',
      new TableIndex({
        name: 'idx_enduser_change_requests_status',
        columnNames: ['status'],
      })
    );

    await queryRunner.createIndex(
      'enduser_change_requests',
      new TableIndex({
        name: 'idx_enduser_change_requests_requested_at',
        columnNames: ['requested_at'],
      })
    );

    await queryRunner.createIndex(
      'enduser_change_requests',
      new TableIndex({
        name: 'idx_enduser_change_requests_user_status',
        columnNames: ['user_id', 'status'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('enduser_change_requests', 'idx_enduser_change_requests_user_status');
    await queryRunner.dropIndex('enduser_change_requests', 'idx_enduser_change_requests_requested_at');
    await queryRunner.dropIndex('enduser_change_requests', 'idx_enduser_change_requests_status');
    await queryRunner.dropIndex('enduser_change_requests', 'idx_enduser_change_requests_user_id');

    await queryRunner.dropIndex('partner_change_requests', 'idx_partner_change_requests_partner_status');
    await queryRunner.dropIndex('partner_change_requests', 'idx_partner_change_requests_requested_at');
    await queryRunner.dropIndex('partner_change_requests', 'idx_partner_change_requests_requested_by');
    await queryRunner.dropIndex('partner_change_requests', 'idx_partner_change_requests_status');
    await queryRunner.dropIndex('partner_change_requests', 'idx_partner_change_requests_partner_id');

    // Drop foreign keys
    await queryRunner.dropForeignKey('enduser_change_requests', 'fk_enduser_change_requests_processed_by');
    await queryRunner.dropForeignKey('enduser_change_requests', 'fk_enduser_change_requests_user_id');

    await queryRunner.dropForeignKey('partner_change_requests', 'fk_partner_change_requests_processed_by');
    await queryRunner.dropForeignKey('partner_change_requests', 'fk_partner_change_requests_requested_by');
    await queryRunner.dropForeignKey('partner_change_requests', 'fk_partner_change_requests_partner_id');

    // Drop tables
    await queryRunner.dropTable('enduser_change_requests');
    await queryRunner.dropTable('partner_change_requests');

    // Drop enum types
    await queryRunner.query('DROP TYPE partner_change_type');
    await queryRunner.query('DROP TYPE change_request_status');
  }
}
