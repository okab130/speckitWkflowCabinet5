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
import { Partner } from './Partner';
import { RegistrationRequestStatus } from './enums';

/**
 * Registration Request Status
 * @deprecated Use RegistrationRequestStatus from enums instead
 */
export enum RequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * Partner Registration Request Entity
 * Tracks partner registration approval workflow
 */
@Entity('partner_registration_requests')
export class PartnerRegistrationRequest {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  companyName!: string;

  @Column({ type: 'text' })
  companyAddress!: string;

  @Column({ type: 'varchar', length: 255 })
  pdfEncryptionPassword!: string;

  // Contact 1 (Required)
  @Column({ type: 'varchar', length: 100 })
  contact1Name!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  contact1Email!: string;

  @Column({ type: 'varchar', length: 255 })
  contact1PasswordHash!: string;

  // Contact 2 (Optional)
  @Column({ type: 'varchar', length: 100, nullable: true })
  contact2Name?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  @Index()
  contact2Email?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  contact2PasswordHash?: string;

  // Contact 3 (Optional)
  @Column({ type: 'varchar', length: 100, nullable: true })
  contact3Name?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  @Index()
  contact3Email?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  contact3PasswordHash?: string;

  @Column({
    type: 'varchar',
    default: RegistrationRequestStatus.PENDING,
  })
  @Index()
  status!: RegistrationRequestStatus;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  @CreateDateColumn()
  requestedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  processedAt?: Date;

  @Column({ type: 'uuid', nullable: true })
  processedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'processed_by' })
  processor?: User;

  @Column({ type: 'uuid', nullable: true })
  partnerId?: string;

  @ManyToOne(() => Partner, (partner) => partner.registrationRequests, {
    nullable: true,
  })
  @JoinColumn({ name: 'partner_id' })
  partner?: Partner;
}
