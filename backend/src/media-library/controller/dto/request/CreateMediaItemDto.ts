import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, IsArray } from 'class-validator';

export class CreateMediaItemDto {
  @ApiProperty({
    description: 'ID of the file to create media item from',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  fileId: string;

  @ApiPropertyOptional({
    description: 'Title of the media item',
    example: 'Summer Vacation Photo',
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({
    description: 'Description of the media item',
    example: 'Beautiful sunset at the beach',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Tags for organizing media items',
    example: ['vacation', 'beach', 'sunset'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}
