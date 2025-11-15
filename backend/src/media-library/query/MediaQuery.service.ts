import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { MediaItemStatus } from 'src/media-library/domain/MediaLibraryItem';
import { MediaLibraryItemEntity } from '../infrastructure/repositories/postgres/entities/MediaLibraryItem.entity';
import { SharedMediaItemEntity } from '../infrastructure/repositories/postgres/entities/ShareMediaItems';
import { ObjectStorage } from '@common/files/application/ports/ObjectStorage';

export interface MediaQueryResult {
  id: string;
  title: string | null;
  isOwner: boolean;
  ownerEmail: string;
  fileId: string;
  fileKey: string;
  fileName: string;
  fileMimetype: string;
  fileSize: number;
  presignedUrl?: string;
}

@Injectable()
export class MediaQueryService {
  private readonly PRESIGNED_URL_EXPIRY = 900;

  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
    private readonly objectStorage: ObjectStorage,
  ) {}

  async getMediaForUser(userId: string): Promise<MediaQueryResult[]> {
    const ownedMedia = await this.getOwnedMediaRaw(userId);
    const sharedMedia = await this.getSharedWithMeRaw(userId);

    const allMedia = [...ownedMedia, ...sharedMedia];

    return await this.attachPresignedUrls(allMedia);
  }

  async getOwnedMedia(userId: string): Promise<MediaQueryResult[]> {
    const ownedMedia = await this.getOwnedMediaRaw(userId);
    return await this.attachPresignedUrls(ownedMedia);
  }

  async getSharedWithMe(userId: string): Promise<MediaQueryResult[]> {
    const sharedMedia = await this.getSharedWithMeRaw(userId);
    return await this.attachPresignedUrls(sharedMedia);
  }

  async getSharedByMe(userId: string): Promise<MediaQueryResult[]> {
    const sharedByMe = await this.entityManager
      .createQueryBuilder(SharedMediaItemEntity, 'shared')
      .innerJoin(
        MediaLibraryItemEntity,
        'media',
        'media.id = shared.mediaItemId',
      )
      .leftJoin('media.file', 'file')
      .where('media.userId = :userId', { userId })
      .andWhere('media.status = :status', { status: MediaItemStatus.ACTIVE })
      .andWhere('(shared.expiresAt IS NULL OR shared.expiresAt > :now)', {
        now: new Date(),
      })
      .select([
        'media.id as id',
        'media.title as title',
        'true as "isOwner"',
        'media.userEmail as "ownerEmail"',
        'file.id as "fileId"',
        'file.key as "fileKey"',
        'file.name as "fileName"',
        'file.mimetype as "fileMimetype"',
        'file.size as "fileSize"',
      ])
      .getRawMany<Omit<MediaQueryResult, 'presignedUrl'>>();

    return await this.attachPresignedUrls(sharedByMe);
  }

  private async getOwnedMediaRaw(
    userId: string,
  ): Promise<Omit<MediaQueryResult, 'presignedUrl'>[]> {
    return await this.entityManager
      .createQueryBuilder(MediaLibraryItemEntity, 'media')
      .leftJoin('media.file', 'file')
      .where('media.userId = :userId', { userId })
      .andWhere('media.status = :status', { status: MediaItemStatus.ACTIVE })
      .select([
        'media.id as id',
        'media.title as title',
        'true as "isOwner"',
        'media.userEmail as "ownerEmail"',
        'file.id as "fileId"',
        'file.key as "fileKey"',
        'file.name as "fileName"',
        'file.mimetype as "fileMimetype"',
        'file.size as "fileSize"',
      ])
      .getRawMany<Omit<MediaQueryResult, 'presignedUrl'>>();
  }

  private async getSharedWithMeRaw(
    userId: string,
  ): Promise<Omit<MediaQueryResult, 'presignedUrl'>[]> {
    return await this.entityManager
      .createQueryBuilder(SharedMediaItemEntity, 'shared')
      .innerJoin(
        MediaLibraryItemEntity,
        'media',
        'media.id = shared.mediaItemId',
      )
      .leftJoin('media.file', 'file')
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
        'file.id as "fileId"',
        'file.key as "fileKey"',
        'file.name as "fileName"',
        'file.mimetype as "fileMimetype"',
        'file.size as "fileSize"',
      ])
      .getRawMany<Omit<MediaQueryResult, 'presignedUrl'>>();
  }

  private async attachPresignedUrls(
    mediaItems: Omit<MediaQueryResult, 'presignedUrl'>[],
  ): Promise<MediaQueryResult[]> {
    return await Promise.all(
      mediaItems.map(async (media) => ({
        ...media,
        presignedUrl: await this.objectStorage.getPresignedUrl(
          media.fileKey,
          this.PRESIGNED_URL_EXPIRY,
        ),
      })),
    );
  }
}
