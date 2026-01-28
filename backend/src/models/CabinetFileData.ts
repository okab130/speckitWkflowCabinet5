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
import { CabinetFile } from './CabinetFile';

/**
 * CabinetFileData Entity
 * Represents binary file storage with version history
 */
@Entity('cabinet_file_data')
@Index(['fileId', 'version'], { unique: true })
export class CabinetFileData {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'file_id', type: 'uuid' })
  @Index()
  fileId!: string;

  @Column({ type: 'integer' })
  version!: number;

  @Column({ name: 'binary_data', type: 'bytea' })
  binaryData!: Buffer;

  @CreateDateColumn({ name: 'uploaded_at' })
  uploadedAt!: Date;

  @Column({ name: 'uploaded_by', type: 'uuid' })
  uploadedBy!: string;

  // File relationship
  @ManyToOne(() => CabinetFile, (file) => file.fileData)
  @JoinColumn({ name: 'file_id' })
  file!: CabinetFile;

  // Uploader relationship
  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploaded_by' })
  uploader!: User;
}
