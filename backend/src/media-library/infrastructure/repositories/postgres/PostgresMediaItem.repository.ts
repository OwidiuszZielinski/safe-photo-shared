import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MediaItemMapper } from 'src/media-library/application/MediaItemMapper';
import { MediaLibraryItemRepository } from 'src/media-library/application/ports/MediaItemRepository.port';
import { Repository } from 'typeorm';
import { MediaLibraryItemEntity } from './entities/MediaLibraryItem.entity';
import { MediaLibraryItem } from 'src/media-library/domain/MediaLibraryItem';

@Injectable()
export class PostgresMediaLibraryItemRepository
  implements MediaLibraryItemRepository
{
  private readonly mapper: MediaItemMapper;

  constructor(
    @InjectRepository(MediaLibraryItemEntity)
    private readonly repository: Repository<MediaLibraryItemEntity>,
  ) {
    this.mapper = new MediaItemMapper();
  }

  async save(item: MediaLibraryItem): Promise<MediaLibraryItem> {
    const entity = this.mapper.toEntity(item);
    const saved = await this.repository.save(entity);
    return this.mapper.toDomain(saved);
  }

  async findById(id: string): Promise<MediaLibraryItem | null> {
    const entity = await this.repository.findOne({
      where: { id },
      relations: ['file'],
    });
    return entity ? this.mapper.toDomain(entity) : null;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete({ id });
  }
}
