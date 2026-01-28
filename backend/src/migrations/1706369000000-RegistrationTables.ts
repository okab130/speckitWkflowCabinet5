import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableCheck } from 'typeorm';

/**
 * Migration: Registration Tables
 * Creates partners, partner_registration_requests, and enduser_registration_requests tables
 */
export class RegistrationTables1706369000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create partners table
    await queryRunner.createTable(
      new Table({
        name: 'partners',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'code',
            type: 'integer',
            isUnique: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '200',
          },
          {
            name: 'address',
            type: 'text',
          },
          {
            name: 'folder_name',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'pdf_encryption_password',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'approved_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'approved_by',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true
    );

    // Add CHECK constraint for partner code range
    await queryRunner.createCheckConstraint(
      'partners',
      new TableCheck({
        name: 'CHK_partners_code_range',
        expression: 'code >= 20000 AND code <= 29999',
      })
    );

    // Add foreign key for approved_by
    await queryRunner.createForeignKey(
      'partners',
      new TableForeignKey({
        columnNames: ['approved_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    // Create indexes for partners
    await queryRunner.createIndex('partners',
      new (require('typeorm').TableIndex)({
        name: 'IDX_partners_code',
        columnNames: ['code'],
      })
    );

    await queryRunner.createIndex('partners',
      new (require('typeorm').TableIndex)({
        name: 'IDX_partners_is_active',
        columnNames: ['is_active'],
      })
    );

    // Create partner_registration_requests table
    await queryRunner.createTable(
      new Table({
        name: 'partner_registration_requests',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'company_name',
            type: 'varchar',
            length: '200',
          },
          {
            name: 'company_address',
            type: 'text',
          },
          {
            name: 'pdf_encryption_password',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'contact1_name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'contact1_email',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'contact1_password_hash',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'contact2_name',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'contact2_email',
            type: 'varchar',
            length: '255',
            isNullable: true,
            isUnique: true,
          },
          {
            name: 'contact2_password_hash',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'contact3_name',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'contact3_email',
            type: 'varchar',
            length: '255',
            isNullable: true,
            isUnique: true,
          },
          {
            name: 'contact3_password_hash',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'approved', 'rejected'],
            default: "'pending'",
          },
          {
            name: 'rejection_reason',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'requested_at',
            type: 'timestamp',
            default: 'now()',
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
          {
            name: 'partner_id',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Add foreign keys for partner_registration_requests
    await queryRunner.createForeignKey(
      'partner_registration_requests',
      new TableForeignKey({
        columnNames: ['processed_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    await queryRunner.createForeignKey(
      'partner_registration_requests',
      new TableForeignKey({
        columnNames: ['partner_id'],
        referencedTableName: 'partners',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    // Create indexes for partner_registration_requests
    await queryRunner.createIndex('partner_registration_requests',
      new (require('typeorm').TableIndex)({
        name: 'IDX_partner_requests_status',
        columnNames: ['status'],
      })
    );

    // Create enduser_registration_requests table
    await queryRunner.createTable(
      new Table({
        name: 'enduser_registration_requests',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'password_hash',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'full_name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'birth_date',
            type: 'date',
          },
          {
            name: 'address',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'pdf_encryption_password',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'approved', 'rejected'],
            default: "'pending'",
          },
          {
            name: 'rejection_reason',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'requested_at',
            type: 'timestamp',
            default: 'now()',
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
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: true,
          },
        ],
      }),
      true
    );

    // Add foreign keys for enduser_registration_requests
    await queryRunner.createForeignKey(
      'enduser_registration_requests',
      new TableForeignKey({
        columnNames: ['processed_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    await queryRunner.createForeignKey(
      'enduser_registration_requests',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    // Create indexes for enduser_registration_requests
    await queryRunner.createIndex('enduser_registration_requests',
      new (require('typeorm').TableIndex)({
        name: 'IDX_enduser_requests_status',
        columnNames: ['status'],
      })
    );

    await queryRunner.createIndex('enduser_registration_requests',
      new (require('typeorm').TableIndex)({
        name: 'IDX_enduser_requests_email',
        columnNames: ['email'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.dropTable('enduser_registration_requests');
    await queryRunner.dropTable('partner_registration_requests');
    await queryRunner.dropTable('partners');
  }
}
