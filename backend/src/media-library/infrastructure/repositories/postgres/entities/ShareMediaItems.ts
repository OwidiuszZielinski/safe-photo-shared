import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TimestampsPartial } from '@common/persistance/infrastructure/postgres/entities/partials/Timestamps.partial';
import { MediaLibraryItemEntity } from './MediaLibraryItem.entity';

@Entity('shared_media_items')
export class SharedMediaItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  mediaItemId: string;

  @Column('uuid')
  ownerId: string;

  @Column('uuid')
  sharedWithUserId: string;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt?: Date;

  @ManyToOne(() => MediaLibraryItemEntity)
  @JoinColumn({ name: 'mediaItemId' })
  mediaItem?: MediaLibraryItemEntity;

  @Column(() => TimestampsPartial, { prefix: false })
  timestamps: TimestampsPartial;
}
