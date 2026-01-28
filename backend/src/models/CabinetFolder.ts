import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  Check,
} from 'typeorm';
import { User } from './User';
import { Partner } from './Partner';
import { CabinetFile } from './CabinetFile';

/**
 * Folder type enum
 */
export enum FolderType {
  PUBLIC = 'public',
  PARTNER = 'partner',
  ENDUSER = 'enduser',
  CUSTOM = 'custom',
}

/**
 * CabinetFolder Entity
 * Represents hierarchical folder structure in the cabinet system
 */
@Entity('cabinet_folders')
@Check('"depth" >= 0 AND "depth" <= 5')
export class CabinetFolder {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 1000, unique: true })
  @Index()
  path!: string; // Full path, e.g., /public/folder1/folder2

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId?: string | null;

  @Column({ type: 'integer' })
  depth!: number; // 0-5

  @Column({
    name: 'folder_type',
    type: 'varchar',
  })
  folderType!: FolderType;

  @Column({ name: 'partner_id', type: 'uuid', nullable: true })
  partnerId?: string | null;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  // Self-referential relationship for parent
  @ManyToOne(() => CabinetFolder, (folder) => folder.children, {
    nullable: true,
  })
  @JoinColumn({ name: 'parent_id' })
  parent?: CabinetFolder;

  // Self-referential relationship for children
  @OneToMany(() => CabinetFolder, (folder) => folder.parent)
  children!: CabinetFolder[];

  // Files in this folder
  @OneToMany(() => CabinetFile, (file) => file.folder)
  files!: CabinetFile[];

  // Partner relationship
  @ManyToOne(() => Partner, { nullable: true })
  @JoinColumn({ name: 'partner_id' })
  partner?: Partner;

  // User relationship (for enduser folders)
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  // Creator relationship
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator!: User;
}
