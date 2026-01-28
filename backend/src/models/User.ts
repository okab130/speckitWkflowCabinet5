import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

// User type enum
export enum UserType {
  ADMIN = 'admin',
  INTERNAL = 'internal',
  PARTNER = 'partner',
  ENDUSER = 'enduser',
}

@Entity('users')
@Index(['userType', 'isActive']) // For dashboard queries
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 254 })
  @Index()
  email!: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash!: string;

  @Column({
    name: 'user_type',
    type: 'varchar',
    default: UserType.ENDUSER,
  })
  userType!: UserType;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ name: 'partner_id', type: 'uuid', nullable: true })
  partnerId?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'last_login', type: 'timestamp', nullable: true })
  lastLogin?: Date | null;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToOne('UserDetail', 'user', { cascade: true })
  detail?: any;

  @ManyToOne('Partner', 'users', { nullable: true })
  @JoinColumn({ name: 'partner_id' })
  partner?: any;

  // Virtual field for password (not persisted)
  password?: string;

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    return this.userType === UserType.ADMIN;
  }

  /**
   * Check if user is internal
   */
  isInternal(): boolean {
    return this.userType === UserType.INTERNAL || this.userType === UserType.ADMIN;
  }

  /**
   * Check if user is partner
   */
  isPartner(): boolean {
    return this.userType === UserType.PARTNER;
  }

  /**
   * Check if user is end user
   */
  isEndUser(): boolean {
    return this.userType === UserType.ENDUSER;
  }

  /**
   * Check if user is external (partner or end user)
   */
  isExternal(): boolean {
    return this.isPartner() || this.isEndUser();
  }
}
