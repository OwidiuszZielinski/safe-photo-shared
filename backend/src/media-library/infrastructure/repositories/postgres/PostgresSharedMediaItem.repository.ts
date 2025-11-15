import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SharedMediaItemRepository } from 'src/media-library/application/ports/SharedItemRepository.port';
import { SharedItemMapper } from 'src/media-library/application/SharedItemMapper';
import { Repository } from 'typeorm';
import { SharedMediaItemEntity } from './entities/ShareMediaItems';
import { MediaItemMapper } from 'src/media-library/application/MediaItemMapper';
import { SharedMediaItem } from 'src/media-library/domain/SharedMediaItem';

@Injectable()
export class PostgresSharedMediaItemRepository
  implements SharedMediaItemRepository
{
  private readonly mapper: SharedItemMapper;

  constructor(
    @InjectRepository(SharedMediaItemEntity)
    private readonly repository: Repository<SharedMediaItemEntity>,
  ) {
    const mediaItemMapper = new MediaItemMapper();
    this.mapper = new SharedItemMapper(mediaItemMapper);
  }

  async save(item: SharedMediaItem): Promise<SharedMediaItem> {
    const entity = this.mapper.toEntity(item);
    const saved = await this.repository.save(entity);
    return this.mapper.toDomain(saved);
  }

  async findById(id: string): Promise<SharedMediaItem | null> {
    const entity = await this.repository.findOne({
      where: { id },
      relations: ['mediaItem', 'mediaItem.file'],
    });
    return entity ? this.mapper.toDomain(entity) : null;
  }

  async findByIdAndOwnerId(
    id: string,
    ownerId: string,
  ): Promise<SharedMediaItem | null> {
    const entity = await this.repository.findOne({
      where: { id, ownerId },
      relations: ['mediaItem', 'mediaItem.file'],
    });
    return entity ? this.mapper.toDomain(entity) : null;
  }

  async findByMediaItemIdAndSharedWithUserId(
    mediaItemId: string,
    sharedWithUserId: string,
  ): Promise<SharedMediaItem | null> {
    const entity = await this.repository.findOne({
      where: { mediaItemId, sharedWithUserId },
      relations: ['mediaItem', 'mediaItem.file'],
    });
    return entity ? this.mapper.toDomain(entity) : null;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete({ id });
  }
}
