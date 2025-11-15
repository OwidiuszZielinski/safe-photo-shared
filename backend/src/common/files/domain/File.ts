import { TimestampsData } from '@common/persistance/domain/Timestamps';

export enum AppMimeType {
  PNG = 'image/png',
  JPEG = 'image/jpeg',
  GIF = 'image/gif',
  SVG = 'image/svg+xml',
  PDF = 'application/pdf',
}

export type GraphicFileMetadata = {
  density: number;
  width: number;
};

export type SupportedFileMetadata = GraphicFileMetadata | null;

export type S3StorageMetadata = {
  key: string;
  bucket: string;
  etag?: string;
  location?: string;
};

export type SupportedStorageMetadata = S3StorageMetadata | null;

export type File<
  FileMetadata = SupportedFileMetadata,
  StorageMetadata = SupportedStorageMetadata,
> = {
  id: string;
  name: string;
  ownerId: string;
  mimetype: string;
  size: number;
  key: string;
  fileMetadata: FileMetadata;
  storageMetadata: StorageMetadata;
  timestamps: TimestampsData;
};
