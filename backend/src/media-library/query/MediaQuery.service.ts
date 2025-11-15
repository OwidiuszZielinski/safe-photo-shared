import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';

import { MediaItemStatus } from 'src/media-library/domain/MediaLibraryItem';
import { MediaLibraryItemEntity } from '../infrastructure/repositories/postgres/entities/MediaLibraryItem.entity';
import { SharedMediaItemEntity } from '../infrastructure/repositories/postgres/entities/ShareMediaItems';

export interface MediaQueryResult {
  id: string;
  title: string | null;
  isOwner: boolean;
  ownerEmail: string;
}

@Injectable()
export class MediaQueryService {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async getMediaForUser(userId: string): Promise<MediaQueryResult[]> {
    const ownedMedia = await this.entityManager
      .createQueryBuilder(MediaLibraryItemEntity, 'media')
      .where('media.userId = :userId', { userId })
      .andWhere('media.status = :status', { status: MediaItemStatus.ACTIVE })
      .select([
        'media.id as id',
        'media.title as title',
        'true as "isOwner"',
        'media.userEmail as "ownerEmail"',
      ])
      .getRawMany<MediaQueryResult>();

    const sharedMedia = await this.entityManager
      .createQueryBuilder(SharedMediaItemEntity, 'shared')
      .innerJoin(
        MediaLibraryItemEntity,
        'media',
        'media.id = shared.mediaItemId',
      )
      .where('shared.sharedWithUserId = :userId', { userId })
      .andWhere('media.status = :status', { status: MediaItemStatus.ACTIVE })
      .andWhere('(shared.expiresAt IS NULL OR shared.expiresAt > :now)', {
        now: new Date(),
      })
      .select([
        'media.id as id',
        'media.title as title',
        'false as "isOwner"',
        'media.userEmail as "ownerEmail"',
      ])
      .getRawMany<MediaQueryResult>();

    return [...ownedMedia, ...sharedMedia];
  }
}
