import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class PermissionTables1706372000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enums for screen permissions
    await queryRunner.query(`
      CREATE TYPE screen_permission_name AS ENUM ('view', 'create', 'edit', 'delete', 'approve', 'manage')
    `);

    // Create enums for folder permissions
    await queryRunner.query(`
      CREATE TYPE folder_permission_name AS ENUM ('read', 'write')
    `);

    // Create enum for permission entity types
    await queryRunner.query(`
      CREATE TYPE permission_entity_type AS ENUM ('user', 'role', 'partner', 'user_type')
    `);

    // Create screen_permissions table
    await queryRunner.createTable(
      new Table({
        name: 'screen_permissions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'screen_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'permission_name',
            type: 'enum',
            enum: ['view', 'create', 'edit', 'delete', 'approve', 'manage'],
            enumName: 'screen_permission_name',
            isNullable: false,
          },
          {
            name: 'entity_type',
            type: 'enum',
            enum: ['user', 'role', 'partner', 'user_type'],
            enumName: 'permission_entity_type',
            isNullable: false,
          },
          {
            name: 'entity_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'granted_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'granted_by',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true
    );

    // Add indexes for screen_permissions
    await queryRunner.createIndex(
      'screen_permissions',
      new TableIndex({
        name: 'idx_screen_perm_lookup',
        columnNames: ['screen_id', 'entity_type', 'entity_id'],
      })
    );

    await queryRunner.createIndex(
      'screen_permissions',
      new TableIndex({
        name: 'idx_screen_perm_entity',
        columnNames: ['entity_id', 'entity_type'],
      })
    );

    await queryRunner.createIndex(
      'screen_permissions',
      new TableIndex({
        name: 'idx_screen_perm_screen_id',
        columnNames: ['screen_id'],
      })
    );

    await queryRunner.createIndex(
      'screen_permissions',
      new TableIndex({
        name: 'idx_screen_perm_name',
        columnNames: ['permission_name'],
      })
    );

    // Create folder_permissions table
    await queryRunner.createTable(
      new Table({
        name: 'folder_permissions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'folder_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'permission_name',
            type: 'enum',
            enum: ['read', 'write'],
            enumName: 'folder_permission_name',
            isNullable: false,
          },
          {
            name: 'entity_type',
            type: 'enum',
            enum: ['user', 'role', 'partner', 'user_type'],
            enumName: 'permission_entity_type',
            isNullable: false,
          },
          {
            name: 'entity_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'is_inherited',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'granted_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'granted_by',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true
    );

    // Add foreign key for folder_permissions
    await queryRunner.createForeignKey(
      'folder_permissions',
      new TableForeignKey({
        columnNames: ['folder_id'],
        referencedTableName: 'cabinet_folders',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'fk_folder_perm_folder_id',
      })
    );

    // Add indexes for folder_permissions
    await queryRunner.createIndex(
      'folder_permissions',
      new TableIndex({
        name: 'idx_folder_perm_lookup',
        columnNames: ['folder_id', 'entity_type', 'entity_id'],
      })
    );

    await queryRunner.createIndex(
      'folder_permissions',
      new TableIndex({
        name: 'idx_folder_perm_entity',
        columnNames: ['entity_id', 'entity_type'],
      })
    );

    await queryRunner.createIndex(
      'folder_permissions',
      new TableIndex({
        name: 'idx_folder_perm_folder_id',
        columnNames: ['folder_id'],
      })
    );

    await queryRunner.createIndex(
      'folder_permissions',
      new TableIndex({
        name: 'idx_folder_perm_inherited',
        columnNames: ['is_inherited'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables
    await queryRunner.dropTable('folder_permissions', true);
    await queryRunner.dropTable('screen_permissions', true);

    // Drop enums
    await queryRunner.query(`DROP TYPE IF EXISTS screen_permission_name`);
    await queryRunner.query(`DROP TYPE IF EXISTS folder_permission_name`);
    await queryRunner.query(`DROP TYPE IF EXISTS permission_entity_type`);
  }
}
