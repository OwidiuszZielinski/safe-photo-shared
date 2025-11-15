import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  MediaItemStatus,
  MediaLibraryItem,
} from 'src/media-library/domain/MediaLibraryItem';

export class MediaItemResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  fileId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  userId: string;

  @ApiPropertyOptional({ example: 'Summer Vacation Photo' })
  title?: string;

  @ApiPropertyOptional({ example: 'Beautiful sunset at the beach' })
  description?: string;

  @ApiPropertyOptional({ example: ['vacation', 'beach', 'sunset'] })
  tags?: string[];

  @ApiProperty({ enum: MediaItemStatus, example: MediaItemStatus.ACTIVE })
  status: MediaItemStatus;

  @ApiProperty({ example: '2025-11-14T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-11-14T10:00:00Z' })
  updatedAt: Date;

  constructor(item: MediaLibraryItem) {
    this.id = item.id;
    this.fileId = item.fileId;
    this.userId = item.userId;
    this.title = item.title;
    this.description = item.description;
    this.tags = item.tags;
    this.status = item.status;
    this.createdAt = item.timestamps.createdAt;
    this.updatedAt = item.timestamps.updatedAt;
  }
}
