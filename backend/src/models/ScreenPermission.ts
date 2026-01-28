import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Check,
} from 'typeorm';

/**
 * Permission name enum for screens
 */
export enum ScreenPermissionName {
  VIEW = 'view',
  CREATE = 'create',
  EDIT = 'edit',
  DELETE = 'delete',
  APPROVE = 'approve',
  MANAGE = 'manage',
}

/**
 * Entity type enum for permissions
 */
export enum PermissionEntityType {
  USER = 'user',
  ROLE = 'role',
  PARTNER = 'partner',
  USER_TYPE = 'user_type',
}

/**
 * ScreenPermission Entity
 * Manages granular permissions for screens/pages
 * Priority: user > role > partner > user_type
 */
@Entity('screen_permissions')
@Check(
  `(entity_type = 'user' AND entity_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') OR
   (entity_type = 'role' AND entity_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') OR
   (entity_type = 'partner' AND entity_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') OR
   (entity_type = 'user_type' AND entity_id IN ('admin', 'internal', 'partner', 'enduser'))`
)
export class ScreenPermission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'screen_id', type: 'varchar', length: 255 })
  screenId!: string; // e.g., 'cabinet', 'users', 'settings'

  @Column({
    name: 'permission_name',
    type: 'varchar',
  })
  permissionName!: ScreenPermissionName;

  @Column({
    name: 'entity_type',
    type: 'varchar',
  })
  entityType!: PermissionEntityType;

  @Column({ name: 'entity_id', type: 'varchar', length: 255 })
  entityId!: string; // UUID for user/role/partner, string for user_type

  @Column({ name: 'granted_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt!: Date;

  @Column({ name: 'granted_by', type: 'uuid', nullable: true })
  grantedBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
