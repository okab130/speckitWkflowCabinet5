import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
  Check,
} from 'typeorm';
import { User } from './User';
import { PartnerRegistrationRequest } from './PartnerRegistrationRequest';

/**
 * Partner Entity
 * Represents a business partner organization
 */
@Entity('partners')
@Check('"code" >= 20000 AND "code" <= 29999')
export class Partner {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'integer', unique: true })
  @Index()
  code!: number; // Partner code: 20000-29999

  @Column({ type: 'varchar', length: 200 })
  name!: string; // Company name

  @Column({ type: 'text' })
  address!: string; // Company address

  @Column({ type: 'varchar', length: 50 })
  folderName!: string; // Cabinet folder name (equals code as string)

  @Column({ type: 'varchar', length: 255 })
  pdfEncryptionPassword!: string; // Default PDF encryption password

  @Column({ type: 'boolean', default: true })
  @Index()
  isActive!: boolean; // Partner status

  @Column({ type: 'timestamp', nullable: true })
  approvedAt?: Date; // Registration approval timestamp

  @Column({ type: 'uuid', nullable: true })
  approvedBy?: string; // Admin user who approved

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approved_by' })
  approver?: User;

  @CreateDateColumn()
  createdAt!: Date;

  // Relationships
  @OneToMany(() => User, (user) => user.partner)
  users!: User[]; // Partner担当者 (contacts)

  @OneToMany(() => PartnerRegistrationRequest, (request) => request.partner)
  registrationRequests!: PartnerRegistrationRequest[];
}
