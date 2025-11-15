import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RemoveTagDto {
  @ApiProperty({
    description: 'Tag to remove from the media item',
    example: 'nature',
  })
  @IsString()
  tag: string;
}
