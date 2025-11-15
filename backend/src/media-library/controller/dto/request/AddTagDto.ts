import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class AddTagDto {
  @ApiProperty({
    description: 'Tag to add to the media item',
    example: 'nature',
  })
  @IsString()
  tag: string;
}
