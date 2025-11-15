import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FileInfoResponseDto {
  @ApiProperty({
    description: 'File ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  fileId: string;

  @ApiProperty({
    description: 'File storage key',
    example: 'abc123-photo.jpg',
  })
  fileKey: string;

  @ApiProperty({
    description: 'Original file name',
    example: 'photo.jpg',
  })
  fileName: string;

  @ApiProperty({
    description: 'File MIME type',
    example: 'image/jpeg',
  })
  fileMimetype: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1024000,
  })
  fileSize: number;

  @ApiProperty({
    description: 'Presigned URL for file access (valid for 15 minutes)',
    example: 'https://bucket.s3.region.amazonaws.com/file?signature=...',
  })
  presignedUrl: string;
}

export class MediaQueryResponseDto {
  @ApiProperty({
    description: 'Media item ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiPropertyOptional({
    description: 'Media item title',
    example: 'Summer Vacation Photo',
  })
  title: string | null;

  @ApiProperty({
    description: 'Whether the current user is the owner',
    example: true,
  })
  isOwner: boolean;

  @ApiProperty({
    description: 'Email of the media item owner',
    example: 'user@example.com',
  })
  ownerEmail: string;

  @ApiProperty({
    description: 'File information with presigned URL',
    type: FileInfoResponseDto,
  })
  file: FileInfoResponseDto;

  constructor(data: {
    id: string;
    title: string | null;
    isOwner: boolean;
    ownerEmail: string;
    fileId: string;
    fileKey: string;
    fileName: string;
    fileMimetype: string;
    fileSize: number;
    presignedUrl?: string;
  }) {
    this.id = data.id;
    this.title = data.title;
    this.isOwner = data.isOwner;
    this.ownerEmail = data.ownerEmail;
    this.file = {
      fileId: data.fileId,
      fileKey: data.fileKey,
      fileName: data.fileName,
      fileMimetype: data.fileMimetype,
      fileSize: data.fileSize,
      presignedUrl: data.presignedUrl ?? '',
    };
  }
}
