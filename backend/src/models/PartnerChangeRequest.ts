import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Partner } from './Partner';
import { User } from './User';

export enum PartnerChangeType {
  INFO_UPDATE = 'info_update',
  CONTACT_ADD = 'contact_add',
  CONTACT_UPDATE = 'contact_update',
  CONTACT_DELETE = 'contact_delete',
}

export enum ChangeRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

/**
 * PartnerChangeRequest Entity
 * Stores change requests for partner information updates
 */
@Entity('partner_change_requests')
export class PartnerChangeRequest {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'partner_id', type: 'uuid' })
  partnerId!: string;

  @ManyToOne(() => Partner)
  @JoinColumn({ name: 'partner_id' })
  partner!: Partner;

  @Column({
    name: 'change_type',
    type: 'varchar',
  })
  changeType!: PartnerChangeType;

  @Column({ name: 'change_data', type: 'jsonb' })
  changeData!: Record<string, any>;

  @Column({
    type: 'varchar',
    default: ChangeRequestStatus.PENDING,
  })
  status!: ChangeRequestStatus;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason?: string;

  @Column({ name: 'requested_by', type: 'uuid' })
  requestedBy!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'requested_by' })
  requester!: User;

  @CreateDateColumn({ name: 'requested_at' })
  requestedAt!: Date;

  @Column({ name: 'processed_at', type: 'timestamp', nullable: true })
  processedAt?: Date;

  @Column({ name: 'processed_by', type: 'uuid', nullable: true })
  processedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'processed_by' })
  processor?: User;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt?: Date;

  @Column({ name: 'cancelled_by', type: 'uuid', nullable: true })
  cancelledBy?: string;
}
