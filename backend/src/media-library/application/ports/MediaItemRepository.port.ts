import { MediaLibraryItem } from 'src/media-library/domain/MediaLibraryItem';

export abstract class MediaLibraryItemRepository {
  abstract save(item: MediaLibraryItem): Promise<MediaLibraryItem>;
  abstract findById(id: string): Promise<MediaLibraryItem | null>;
  abstract delete(id: string): Promise<void>;
}
