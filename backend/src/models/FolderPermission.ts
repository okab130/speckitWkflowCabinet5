import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { CabinetFolder } from './CabinetFolder';

/**
 * Permission name enum for folders
 */
export enum FolderPermissionName {
  READ = 'read',
  WRITE = 'write',
}

/**
 * Entity type enum for permissions
 */
export enum FolderPermissionEntityType {
  USER = 'user',
  ROLE = 'role',
  PARTNER = 'partner',
  USER_TYPE = 'user_type',
}

/**
 * FolderPermission Entity
 * Manages hierarchical permissions for cabinet folders
 * Features:
 * - Inheritance from parent folders
 * - Child folder overrides parent permissions
 * - Priority: user > role > partner > user_type
 */
@Entity('folder_permissions')
@Index('idx_folder_perm_lookup', ['folderId', 'entityType', 'entityId'])
@Index('idx_folder_perm_entity', ['entityId', 'entityType'])
@Check(
  `(entity_type = 'user' AND entity_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') OR
   (entity_type = 'role' AND entity_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') OR
   (entity_type = 'partner' AND entity_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') OR
   (entity_type = 'user_type' AND entity_id IN ('admin', 'internal', 'partner', 'enduser'))`
)
export class FolderPermission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'folder_id', type: 'uuid' })
  @Index()
  folderId!: string;

  @Column({
    name: 'permission_name',
    type: 'varchar',
  })
  @Index()
  permissionName!: FolderPermissionName;

  @Column({
    name: 'entity_type',
    type: 'varchar',
  })
  @Index()
  entityType!: FolderPermissionEntityType;

  @Column({ name: 'entity_id', type: 'varchar', length: 255 })
  @Index()
  entityId!: string; // UUID for user/role/partner, string for user_type

  @Column({ name: 'is_inherited', default: false })
  isInherited!: boolean; // True if inherited from parent folder

  @Column({ name: 'granted_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt!: Date;

  @Column({ name: 'granted_by', type: 'uuid', nullable: true })
  grantedBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @ManyToOne(() => CabinetFolder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'folder_id' })
  folder?: CabinetFolder;
}
