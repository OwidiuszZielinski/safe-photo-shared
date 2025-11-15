import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdateMediaItemDto {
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
