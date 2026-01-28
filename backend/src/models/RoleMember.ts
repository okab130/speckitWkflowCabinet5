import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Role } from './Role';
import { User } from './User';

@Entity('role_members')
@Index(['role_id', 'user_email'], { unique: true })
export class RoleMember {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  role_id!: string;

  @ManyToOne(() => Role, (role) => role.members)
  @JoinColumn({ name: 'role_id' })
  role!: Role;

  @Column({ type: 'varchar', length: 255 })
  user_email!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_email', referencedColumnName: 'email' })
  user!: User;

  @CreateDateColumn({ type: 'timestamp' })
  assigned_at!: Date;

  @Column({ type: 'uuid', nullable: true })
  assigned_by?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_by' })
  assigner?: User;
}
