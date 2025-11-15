import { SharedMediaItemRepository } from 'src/media-library/application/ports/SharedItemRepository.port';
import { SharedMediaItem } from 'src/media-library/domain/SharedMediaItem';

export class InMemorySharedMediaItemRepository
  implements SharedMediaItemRepository
{
  private items: Map<string, SharedMediaItem> = new Map();

  async save(item: SharedMediaItem): Promise<SharedMediaItem> {
    this.items.set(item.id, item);
    return item;
  }

  async findById(id: string): Promise<SharedMediaItem | null> {
    return this.items.get(id) || null;
  }

  async findByIdAndOwnerId(
    id: string,
    ownerId: string,
  ): Promise<SharedMediaItem | null> {
    const item = this.items.get(id);
    if (!item || item.ownerId !== ownerId) {
      return null;
    }
    return item;
  }

  async findByMediaItemIdAndSharedWithUserId(
    mediaItemId: string,
    sharedWithUserId: string,
  ): Promise<SharedMediaItem | null> {
    return (
      Array.from(this.items.values()).find(
        (item) =>
          item.mediaItemId === mediaItemId &&
          item.sharedWithUserId === sharedWithUserId,
      ) || null
    );
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  clear(): void {
    this.items.clear();
  }
}
