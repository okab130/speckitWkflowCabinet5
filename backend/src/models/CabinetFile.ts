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
  Check,
} from 'typeorm';
import { User } from './User';
import { CabinetFolder } from './CabinetFolder';
import { CabinetFileData } from './CabinetFileData';

/**
 * CabinetFile Entity
 * Represents file metadata in the cabinet system (no binary data)
 */
@Entity('cabinet_files')
@Index(['folderId', 'filename', 'extension'], { unique: true })
@Check('"current_version" >= 1 AND "current_version" <= 999')
@Check('"size_bytes" <= 52428800')
export class CabinetFile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'folder_id', type: 'uuid' })
  @Index()
  folderId!: string;

  @Column({ type: 'varchar', length: 255 })
  filename!: string;

  @Column({ type: 'varchar', length: 50 })
  extension!: string; // e.g., 'pdf', 'jpg', 'docx'

  @Column({ name: 'current_version', type: 'integer', default: 1 })
  currentVersion!: number; // 1-999

  @Column({ name: 'size_bytes', type: 'bigint' })
  sizeBytes!: number; // Max 52428800 (50MB)

  @Column({ name: 'mime_type', type: 'varchar', length: 255 })
  mimeType!: string; // e.g., 'application/pdf'

  @Column({ name: 'encryption_enabled', type: 'boolean', default: false })
  encryptionEnabled!: boolean;

  @Column({ name: 'public_start_date', type: 'date', nullable: true })
  publicStartDate?: Date | null;

  @Column({ name: 'public_end_date', type: 'date', nullable: true })
  publicEndDate?: Date | null;

  @Column({ name: 'uploaded_by', type: 'uuid' })
  uploadedBy!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Folder relationship
  @ManyToOne(() => CabinetFolder, (folder) => folder.files)
  @JoinColumn({ name: 'folder_id' })
  folder!: CabinetFolder;

  // File data (versions)
  @OneToMany(() => CabinetFileData, (fileData) => fileData.file)
  fileData!: CabinetFileData[];

  // Uploader relationship
  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploaded_by' })
  uploader!: User;
}
