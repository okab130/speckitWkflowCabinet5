import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './User';
import { WorkflowApplication } from './WorkflowApplication';

export enum WorkflowAction {
  APPROVE = 'approve',
  REJECT = 'reject',
  DONE = 'done',
  CANCEL = 'cancel',
}

@Entity('workflow_history')
@Index(['application_id', 'performed_at'])
export class WorkflowHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  application_id!: string;

  @ManyToOne(() => WorkflowApplication, (application) => application.history)
  @JoinColumn({ name: 'application_id' })
  application!: WorkflowApplication;

  @Column({ type: 'varchar', length: 200 })
  node_name!: string;

  @Column({
    type: 'varchar',
  })
  action!: WorkflowAction;

  @Column({ type: 'uuid' })
  actor_id!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'actor_id' })
  actor!: User;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @CreateDateColumn({ type: 'timestamp' })
  performed_at!: Date;
}
