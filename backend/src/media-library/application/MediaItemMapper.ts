import {
  MediaLibraryItem,
  MediaLibraryItemData,
} from '../domain/MediaLibraryItem';
import { MediaLibraryItemEntity } from '../infrastructure/repositories/postgres/entities/MediaLibraryItem.entity';

export class MediaItemMapper {
  public toDomain(entity: MediaLibraryItemEntity): MediaLibraryItem {
    const data: MediaLibraryItemData = {
      id: entity.id,
      fileId: entity.fileId,
      userId: entity.userId,
      userEmail: entity.userEmail,
      title: entity.title,
      status: entity.status,
      file: entity.file,
      timestamps: {
        createdAt: entity.timestamps.createdAt,
        updatedAt: entity.timestamps.updatedAt,
        deletedAt: entity.timestamps.deletedAt,
      },
    };

    return new MediaLibraryItem(data);
  }

  public toEntity(domain: MediaLibraryItem): MediaLibraryItemEntity {
    const entity = new MediaLibraryItemEntity();

    entity.id = domain.id;
    entity.fileId = domain.fileId;
    entity.userId = domain.userId;
    entity.userEmail = domain.userEmail;
    entity.title = domain.title;
    entity.status = domain.status;
    entity.timestamps = {
      createdAt: domain.timestamps.createdAt,
      updatedAt: domain.timestamps.updatedAt,
      deletedAt: domain.timestamps.deletedAt,
    };

    return entity;
  }
}
