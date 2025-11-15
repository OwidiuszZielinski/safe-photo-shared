import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsOptional, IsDateString, IsEmail } from 'class-validator';

export class ShareMediaItemDto {
  @ApiProperty({
    description: 'ID of the media item to share',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  mediaItemId: string;

  @ApiProperty({
    description: 'Email of the user to share with',
    example: 'ippe@example.com',
  })
  @IsEmail()
  sharedWithUserEmail: string;

  @ApiPropertyOptional({
    description: 'Optional expiration date for the share',
    example: '2025-12-31T23:59:59Z',
  })
  @IsDateString()
  @IsOptional()
  expiresAt?: string;
}
