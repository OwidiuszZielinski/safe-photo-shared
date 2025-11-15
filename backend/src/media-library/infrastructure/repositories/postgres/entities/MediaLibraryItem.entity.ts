import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TimestampsPartial } from '@common/persistance/infrastructure/postgres/entities/partials/Timestamps.partial';
import { MediaItemStatus } from 'src/media-library/domain/MediaLibraryItem';
import { StoredFileEntity } from '@common/files/infrastructure/repositories/postgres/entities/StoredFile.entity';

@Entity('media_library_items')
export class MediaLibraryItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  fileId: string;

  @Column('uuid')
  userId: string;

  @Column()
  userEmail: string;

  @Column({ nullable: true })
  title?: string;

  @Column({
    type: 'enum',
    enum: MediaItemStatus,
    default: MediaItemStatus.ACTIVE,
  })
  status: MediaItemStatus;

  @ManyToOne(() => StoredFileEntity)
  @JoinColumn({ name: 'fileId' })
  file?: StoredFileEntity;

  @Column(() => TimestampsPartial, { prefix: false })
  timestamps: TimestampsPartial;
}
