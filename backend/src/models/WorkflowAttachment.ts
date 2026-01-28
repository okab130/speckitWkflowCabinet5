import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { WorkflowApplication } from './WorkflowApplication';
import { CabinetFile } from './CabinetFile';

@Entity('workflow_attachments')
@Index(['application_id', 'file_id'], { unique: true })
export class WorkflowAttachment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  application_id!: string;

  @ManyToOne(() => WorkflowApplication, (application) => application.attachments)
  @JoinColumn({ name: 'application_id' })
  application!: WorkflowApplication;

  @Column({ type: 'uuid' })
  file_id!: string;

  @ManyToOne(() => CabinetFile)
  @JoinColumn({ name: 'file_id' })
  file!: CabinetFile;
}
