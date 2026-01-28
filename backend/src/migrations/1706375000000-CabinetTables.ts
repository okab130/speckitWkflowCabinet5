import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableCheck, TableIndex } from 'typeorm';

/**
 * Migration: Cabinet Tables
 * Creates cabinet_folders, cabinet_files, and cabinet_file_data tables
 */
export class CabinetTables1706375000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create cabinet_folders table
    await queryRunner.createTable(
      new Table({
        name: 'cabinet_folders',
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
            length: '255',
          },
          {
            name: 'path',
            type: 'varchar',
            length: '1000',
            isUnique: true,
          },
          {
            name: 'parent_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'depth',
            type: 'integer',
          },
          {
            name: 'folder_type',
            type: 'enum',
            enum: ['public', 'partner', 'enduser', 'custom'],
          },
          {
            name: 'partner_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'created_by',
            type: 'uuid',
          },
        ],
      }),
      true
    );

    // Add CHECK constraint for depth
    await queryRunner.createCheckConstraint(
      'cabinet_folders',
      new TableCheck({
        name: 'CHK_cabinet_folders_depth',
        expression: 'depth >= 0 AND depth <= 5',
      })
    );

    // Add foreign key for parent_id (self-referential)
    await queryRunner.createForeignKey(
      'cabinet_folders',
      new TableForeignKey({
        columnNames: ['parent_id'],
        referencedTableName: 'cabinet_folders',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      })
    );

    // Add foreign key for partner_id
    await queryRunner.createForeignKey(
      'cabinet_folders',
      new TableForeignKey({
        columnNames: ['partner_id'],
        referencedTableName: 'partners',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    // Add foreign key for user_id
    await queryRunner.createForeignKey(
      'cabinet_folders',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    // Add foreign key for created_by
    await queryRunner.createForeignKey(
      'cabinet_folders',
      new TableForeignKey({
        columnNames: ['created_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'RESTRICT',
      })
    );

    // Create indexes for cabinet_folders
    await queryRunner.createIndex(
      'cabinet_folders',
      new TableIndex({
        name: 'IDX_cabinet_folders_path',
        columnNames: ['path'],
      })
    );

    await queryRunner.createIndex(
      'cabinet_folders',
      new TableIndex({
        name: 'IDX_cabinet_folders_folder_type',
        columnNames: ['folder_type'],
      })
    );

    await queryRunner.createIndex(
      'cabinet_folders',
      new TableIndex({
        name: 'IDX_cabinet_folders_parent_id',
        columnNames: ['parent_id'],
      })
    );

    // Create cabinet_files table
    await queryRunner.createTable(
      new Table({
        name: 'cabinet_files',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'folder_id',
            type: 'uuid',
          },
          {
            name: 'filename',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'extension',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'current_version',
            type: 'integer',
            default: 1,
          },
          {
            name: 'size_bytes',
            type: 'bigint',
          },
          {
            name: 'mime_type',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'encryption_enabled',
            type: 'boolean',
            default: false,
          },
          {
            name: 'public_start_date',
            type: 'date',
            isNullable: true,
          },
          {
            name: 'public_end_date',
            type: 'date',
            isNullable: true,
          },
          {
            name: 'uploaded_by',
            type: 'uuid',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true
    );

    // Add CHECK constraint for current_version
    await queryRunner.createCheckConstraint(
      'cabinet_files',
      new TableCheck({
        name: 'CHK_cabinet_files_current_version',
        expression: 'current_version >= 1 AND current_version <= 999',
      })
    );

    // Add CHECK constraint for size_bytes
    await queryRunner.createCheckConstraint(
      'cabinet_files',
      new TableCheck({
        name: 'CHK_cabinet_files_size_bytes',
        expression: 'size_bytes <= 52428800',
      })
    );

    // Add UNIQUE constraint for (folder_id, filename, extension)
    await queryRunner.createIndex(
      'cabinet_files',
      new TableIndex({
        name: 'UQ_cabinet_files_folder_filename_extension',
        columnNames: ['folder_id', 'filename', 'extension'],
        isUnique: true,
      })
    );

    // Add foreign key for folder_id
    await queryRunner.createForeignKey(
      'cabinet_files',
      new TableForeignKey({
        columnNames: ['folder_id'],
        referencedTableName: 'cabinet_folders',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      })
    );

    // Add foreign key for uploaded_by
    await queryRunner.createForeignKey(
      'cabinet_files',
      new TableForeignKey({
        columnNames: ['uploaded_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'RESTRICT',
      })
    );

    // Create indexes for cabinet_files
    await queryRunner.createIndex(
      'cabinet_files',
      new TableIndex({
        name: 'IDX_cabinet_files_folder_id',
        columnNames: ['folder_id'],
      })
    );

    await queryRunner.createIndex(
      'cabinet_files',
      new TableIndex({
        name: 'IDX_cabinet_files_public_dates',
        columnNames: ['public_start_date', 'public_end_date'],
      })
    );

    // Create cabinet_file_data table
    await queryRunner.createTable(
      new Table({
        name: 'cabinet_file_data',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'file_id',
            type: 'uuid',
          },
          {
            name: 'version',
            type: 'integer',
          },
          {
            name: 'binary_data',
            type: 'bytea',
          },
          {
            name: 'uploaded_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'uploaded_by',
            type: 'uuid',
          },
        ],
      }),
      true
    );

    // Add UNIQUE constraint for (file_id, version)
    await queryRunner.createIndex(
      'cabinet_file_data',
      new TableIndex({
        name: 'UQ_cabinet_file_data_file_version',
        columnNames: ['file_id', 'version'],
        isUnique: true,
      })
    );

    // Add foreign key for file_id
    await queryRunner.createForeignKey(
      'cabinet_file_data',
      new TableForeignKey({
        columnNames: ['file_id'],
        referencedTableName: 'cabinet_files',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      })
    );

    // Add foreign key for uploaded_by
    await queryRunner.createForeignKey(
      'cabinet_file_data',
      new TableForeignKey({
        columnNames: ['uploaded_by'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'RESTRICT',
      })
    );

    // Create index for cabinet_file_data
    await queryRunner.createIndex(
      'cabinet_file_data',
      new TableIndex({
        name: 'IDX_cabinet_file_data_file_id',
        columnNames: ['file_id'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.dropTable('cabinet_file_data');
    await queryRunner.dropTable('cabinet_files');
    await queryRunner.dropTable('cabinet_folders');
  }
}
