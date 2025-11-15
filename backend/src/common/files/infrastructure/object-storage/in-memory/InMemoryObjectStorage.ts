import { Injectable, Logger } from '@nestjs/common';
import { Readable } from 'stream';
import { createHash } from 'crypto';
import { AppMimeType } from '@common/files/domain/File';
import {
  ObjectStorage,
  ObjectStoragePutResult,
} from '@common/files/application/ports/ObjectStorage';

interface InMemoryFile {
  buffer: Buffer;
  size: number;
  mimeType: AppMimeType;
}

@Injectable()
export class InMemoryObjectStorage implements ObjectStorage {
  public readonly bucket = 'default';

  private readonly logger = new Logger(InMemoryObjectStorage.name);
  private readonly fileStorage: Map<string, Map<string, InMemoryFile>> =
    new Map();

  public async putObject(
    fileName: string,
    fileStream: Readable,
    fileSize: number,
    fileMimetype: AppMimeType,
  ): Promise<ObjectStoragePutResult> {
    const chunks: Buffer[] = [];

    for await (const chunk of fileStream) {
      if (Buffer.isBuffer(chunk)) chunks.push(chunk);
      else if (chunk instanceof Uint8Array) chunks.push(Buffer.from(chunk));
      else throw new Error('Received chunk is not a Buffer or Uint8Array');
    }

    const buffer = Buffer.concat(chunks);

    if (!this.fileStorage.has(this.bucket)) {
      this.fileStorage.set(this.bucket, new Map());
    }

    this.fileStorage.get(this.bucket)!.set(fileName, {
      buffer,
      size: fileSize,
      mimeType: fileMimetype,
    });

    const etag = this.computeEtag(buffer);

    this.logger.log(
      `Stored ${fileName} (${fileSize} bytes) in bucket ${this.bucket}`,
    );

    return {
      provider: 'in-memory',
      key: fileName,
      bucket: this.bucket,
      etag,
      location: `inmemory://${this.bucket}/${fileName}`,
    };
  }

  public async removeObject(fileName: string): Promise<void> {
    const bucketMap = this.fileStorage.get(this.bucket);
    if (bucketMap?.has(fileName)) {
      bucketMap.delete(fileName);
      this.logger.log(`Removed ${fileName} from bucket ${this.bucket}`);
    } else {
      this.logger.warn(`File ${fileName} not found in bucket ${this.bucket}`);
    }
  }

  public async getPresignedUrl(
    key: string,
    expiresIn?: number,
  ): Promise<string> {
    return 'https://mock';
  }

  private computeEtag(buffer: Buffer): string {
    return createHash('md5').update(buffer).digest('hex');
  }
}
