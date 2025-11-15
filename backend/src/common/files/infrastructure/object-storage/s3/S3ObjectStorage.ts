import { Injectable, Logger } from '@nestjs/common';
import { AppMimeType } from '@common/files/domain/File';
import {
  ObjectStorage,
  ObjectStoragePutResult,
} from '@common/files/application/ports/ObjectStorage';
import { Readable } from 'stream';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  PutObjectCommandOutput,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3ObjectStorage implements ObjectStorage {
  private readonly logger = new Logger(S3ObjectStorage.name);
  private readonly bucket: string;

  constructor(
    private readonly s3: S3Client,
    private readonly config: ConfigService,
  ) {
    this.bucket = config.get<string>('S3_BUCKET')!;
  }

  async putObject(
    fileName: string,
    fileStream: Readable,
    fileSize: number,
    fileMimetype: AppMimeType,
  ): Promise<ObjectStoragePutResult> {
    const result: PutObjectCommandOutput = await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: fileName,
        Body: fileStream,
        ContentType: fileMimetype,
        ContentLength: fileSize,
      }),
    );

    this.logger.log(
      `Uploaded ${fileName} (${fileSize} bytes) to ${this.bucket}`,
    );

    return {
      provider: 's3',
      key: fileName,
      bucket: this.bucket,
      etag: result.ETag,
      location: `s3://${this.bucket}/${fileName}`,
    };
  }

  async removeObject(fileName: string): Promise<void> {
    await this.s3.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: fileName,
      }),
    );
    this.logger.log(`Removed ${fileName} from ${this.bucket}`);
  }

  async getPresignedUrl(key: string, expiresIn: number = 900): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    return await getSignedUrl(this.s3, command, { expiresIn });
  }
}
