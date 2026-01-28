import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';

@Entity('user_details')
export class UserDetail {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  @Column({ name: 'full_name', length: 100 })
  fullName!: string;

  @Column({ name: 'full_name_kana', type: 'varchar', length: 100, nullable: true })
  fullNameKana?: string | null;

  @Column({ name: 'phone_number', type: 'varchar', length: 20, nullable: true })
  phoneNumber?: string | null;

  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate?: Date | null;

  @Column({ type: 'text', nullable: true })
  address?: string | null;

  @Column({ name: 'pdf_encryption_password', type: 'varchar', length: 255, nullable: true })
  pdfEncryptionPassword?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToOne('User', 'detail', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: any;

  /**
   * Check if user has PDF encryption configured
   */
  hasPdfEncryption(): boolean {
    return !!this.pdfEncryptionPassword && this.pdfEncryptionPassword.length > 0;
  }

  /**
   * Get display name (full name or kana if available)
   */
  getDisplayName(): string {
    return this.fullName || this.fullNameKana || 'Unknown User';
  }

  /**
   * Format birth date to Japanese format
   */
  getFormattedBirthDate(): string | null {
    if (!this.birthDate) return null;

    const date = new Date(this.birthDate);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }
}
