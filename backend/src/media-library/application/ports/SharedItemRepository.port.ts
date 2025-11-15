import { SharedMediaItem } from 'src/media-library/domain/SharedMediaItem';

export abstract class SharedMediaItemRepository {
  abstract save(item: SharedMediaItem): Promise<SharedMediaItem>;
  abstract findById(id: string): Promise<SharedMediaItem | null>;
  abstract findByIdAndOwnerId(
    id: string,
    ownerId: string,
  ): Promise<SharedMediaItem | null>;
  abstract findByMediaItemIdAndSharedWithUserId(
    mediaItemId: string,
    sharedWithUserId: string,
  ): Promise<SharedMediaItem | null>;
  abstract delete(id: string): Promise<void>;
}
