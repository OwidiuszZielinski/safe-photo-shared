import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SharedMediaItem } from 'src/media-library/domain/SharedMediaItem';

export class SharedMediaItemResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  mediaItemId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  ownerId: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174001' })
  sharedWithUserId: string;

  @ApiPropertyOptional({ example: '2025-12-31T23:59:59Z' })
  expiresAt?: Date;

  @ApiProperty({ example: '2025-11-14T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-11-14T10:00:00Z' })
  updatedAt: Date;

  constructor(item: SharedMediaItem) {
    this.id = item.id;
    this.mediaItemId = item.mediaItemId;
    this.ownerId = item.ownerId;
    this.sharedWithUserId = item.sharedWithUserId;
    this.expiresAt = item.expiresAt;
    this.createdAt = item.timestamps.createdAt;
    this.updatedAt = item.timestamps.updatedAt;
  }
}
