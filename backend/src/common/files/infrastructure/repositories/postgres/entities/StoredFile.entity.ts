import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { TimestampsPartial } from '@common/persistance/infrastructure/postgres/entities/partials/Timestamps.partial';
import type {
  SupportedFileMetadata,
  SupportedStorageMetadata,
} from '@common/files/domain/File';

@Entity('files')
export class StoredFileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  ownerId: string;

  @Column()
  name: string;

  @Column()
  mimetype: string;

  @Column()
  size: number;

  @Column()
  key: string;

  @Column({ type: 'json', nullable: true })
  fileMetadata?: SupportedFileMetadata;

  @Column({ type: 'json', nullable: true })
  storageMetadata?: SupportedStorageMetadata;

  @Column(() => TimestampsPartial, { prefix: false })
  timestamps: TimestampsPartial;
}
