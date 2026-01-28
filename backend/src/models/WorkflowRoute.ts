import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './User';
import { WorkflowApplication } from './WorkflowApplication';

export enum ApplicationType {
  WORK = 'work',
  CONSTRUCTION = 'construction',
}

export interface WorkflowNode {
  step: number;
  name: string;
  type: string;
  role_id: string | null;
  actions: string[];
}

export interface NodeConfig {
  nodes: WorkflowNode[];
}

@Entity('workflow_routes')
export class WorkflowRoute {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({
    type: 'varchar',
  })
  application_type!: ApplicationType;

  @Column({ type: 'jsonb' })
  node_config!: NodeConfig;

  @Column({ type: 'boolean', default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;

  @Column({ type: 'uuid', nullable: true })
  created_by?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @OneToMany(() => WorkflowApplication, (application) => application.route)
  applications!: WorkflowApplication[];
}