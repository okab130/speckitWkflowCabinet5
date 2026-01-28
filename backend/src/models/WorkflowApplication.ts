import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  VersionColumn,
} from 'typeorm';
import { User } from './User';
import { Partner } from './Partner';
import { WorkflowRoute, ApplicationType } from './WorkflowRoute';
import { WorkflowHistory } from './WorkflowHistory';
import { WorkflowAttachment } from './WorkflowAttachment';

export enum ApplicationStatus {
  SUBMITTED = 'submitted',
  RECEPTION_DONE = 'reception_done',
  APPROVED = 'approved',
  WORK_STARTED = 'work_started',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export interface WorkApplicationData {
  application_date: string;
  applicant_company: string;
  applicant_name: string;
  phone_number: string;
  work_type: string;
  project_number?: string;
  work_name: string;
  work_target: string;
  work_schedule_start: string;
  work_schedule_end: string;
  work_location: string;
  workers: string;
  work_supervisor: string;
  work_content: string;
  department?: string;
  contact_person: string;
  contact_phone: string;
}

export interface ConstructionApplicationData extends WorkApplicationData {
  construction_permit_number?: string;
  safety_measures?: string;
}

@Entity('workflow_applications')
@Index(['status', 'submitted_at'])
@Index(['applicant_id', 'submitted_at'])
@Index(['partner_id', 'status'])
export class WorkflowApplication {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  route_id!: string;

  @ManyToOne(() => WorkflowRoute, (route) => route.applications)
  @JoinColumn({ name: 'route_id' })
  route!: WorkflowRoute;

  @Column({
    type: 'varchar',
  })
  application_type!: ApplicationType;

  @Column({ type: 'uuid' })
  applicant_id!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'applicant_id' })
  applicant!: User;

  @Column({ type: 'uuid', nullable: true })
  partner_id?: string;

  @ManyToOne(() => Partner, { nullable: true })
  @JoinColumn({ name: 'partner_id' })
  partner?: Partner;

  @Column({ type: 'jsonb' })
  application_data!: WorkApplicationData | ConstructionApplicationData;

  @Column({ type: 'int', default: 1 })
  current_node!: number;

  @Column({
    type: 'varchar',
    default: ApplicationStatus.SUBMITTED,
  })
  status!: ApplicationStatus;

  @VersionColumn()
  version!: number;

  @CreateDateColumn({ type: 'timestamp' })
  submitted_at!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at!: Date;

  @OneToMany(() => WorkflowHistory, (history) => history.application)
  history!: WorkflowHistory[];

  @OneToMany(() => WorkflowAttachment, (attachment) => attachment.application)
  attachments!: WorkflowAttachment[];
}
