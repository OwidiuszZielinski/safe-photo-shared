import { MediaLibraryItemRepository } from 'src/media-library/application/ports/MediaItemRepository.port';
import { MediaLibraryItem } from 'src/media-library/domain/MediaLibraryItem';

export class InMemoryMediaLibraryItemRepository
  implements MediaLibraryItemRepository
{
  private items: Map<string, MediaLibraryItem> = new Map();

  async save(item: MediaLibraryItem): Promise<MediaLibraryItem> {
    this.items.set(item.id, item);
    return item;
  }

  async findById(id: string): Promise<MediaLibraryItem | null> {
    return this.items.get(id) || null;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  clear(): void {
    this.items.clear();
  }
}
