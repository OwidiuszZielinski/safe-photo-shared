import {
  SharedMediaItem,
  SharedMediaItemData,
} from '../domain/SharedMediaItem';
import { SharedMediaItemEntity } from '../infrastructure/repositories/postgres/entities/ShareMediaItems';
import { MediaItemMapper } from './MediaItemMapper';

export class SharedItemMapper {
  constructor(private readonly mediaItemMapper: MediaItemMapper) {}

  public toDomain(entity: SharedMediaItemEntity): SharedMediaItem {
    const data: SharedMediaItemData = {
      id: entity.id,
      mediaItemId: entity.mediaItemId,
      ownerId: entity.ownerId,
      sharedWithUserId: entity.sharedWithUserId,
      expiresAt: entity.expiresAt,
      mediaItem: entity.mediaItem
        ? this.mediaItemMapper.toDomain(entity.mediaItem)
        : undefined,
      timestamps: {
        createdAt: entity.timestamps.createdAt,
        updatedAt: entity.timestamps.updatedAt,
        deletedAt: entity.timestamps.deletedAt,
      },
    };

    return new SharedMediaItem(data);
  }

  public toEntity(domain: SharedMediaItem): SharedMediaItemEntity {
    const entity = new SharedMediaItemEntity();

    entity.id = domain.id;
    entity.mediaItemId = domain.mediaItemId;
    entity.ownerId = domain.ownerId;
    entity.sharedWithUserId = domain.sharedWithUserId;
    entity.expiresAt = domain.expiresAt;
    entity.timestamps = {
      createdAt: domain.timestamps.createdAt,
      updatedAt: domain.timestamps.updatedAt,
      deletedAt: domain.timestamps.deletedAt,
    };

    return entity;
  }
}
