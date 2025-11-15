import { Readable } from 'stream';

export type ObjectStoragePutResult = {
  provider: string;
  key: string;
  bucket: string;
  etag?: string;
  location?: string;
};

export abstract class ObjectStorage {
  public abstract putObject(
    fileName: string,
    fileStream: Readable,
    fileSize: number,
    fileMimetype: string,
  ): Promise<ObjectStoragePutResult>;
  public abstract removeObject(filename: string): Promise<void>;
  public abstract getPresignedUrl(
    key: string,
    expiresIn?: number,
  ): Promise<string>;
}
