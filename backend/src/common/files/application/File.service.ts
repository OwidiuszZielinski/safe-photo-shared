import { Injectable } from '@nestjs/common';
import { FileDao } from '@common/files/application/ports/FileDao';
import { ObjectStorage } from '@common/files/application/ports/ObjectStorage';
import { Readable } from 'stream';
import { AppMimeType, File } from '@common/files/domain/File';
import { v4 as uuidv4 } from 'uuid';
import { Timestamps } from '@common/persistance/domain/Timestamps';
import { ErrorMessages, Errors } from '@common/errors';
import { User } from '@iam/domain/User';

@Injectable()
export class FileService {
  private readonly allowedMimeTypes: string[] = Object.values(AppMimeType);

  constructor(
    private readonly fileRepository: FileDao,
    private readonly objectStorage: ObjectStorage,
  ) {}

  public async getFileById(id: string): Promise<File> {
    const file = await this.fileRepository.findOneById(id);
    if (!file) {
      throw Errors.notFound(ErrorMessages.FileNotFound, { id });
    }
    return file;
  }

  public async upload(
    ownerId: string,
    { size, mimetype, originalname, buffer }: Express.Multer.File,
  ) {
    this.assertSupportedMimeType(mimetype);

    const name = this.generateFileName(originalname);
    const stream = Readable.from(buffer);

    const obj = await this.objectStorage.putObject(
      name,
      stream,
      size,
      mimetype,
    );

    const storedFile: File = {
      id: uuidv4(),
      name,
      mimetype,
      ownerId,
      size,
      key: obj.key,
      fileMetadata: null,
      storageMetadata: obj,
      timestamps: Timestamps.create(),
    };

    await this.fileRepository.save(storedFile);

    return storedFile;
  }

  public async delete(id: string) {
    const file = await this.fileRepository.findOneById(id);
    if (!file) {
      throw Errors.notFound(ErrorMessages.FileNotFound);
    }

    await this.fileRepository.delete(file.id);
  }

  private assertSupportedMimeType(mimeType: string) {
    if (!this.allowedMimeTypes.includes(mimeType)) {
      throw Errors.invalid(ErrorMessages.FileInvalidType, { mimeType });
    }
  }

  private generateFileName(original: string): string {
    return `${uuidv4()}-${original}`;
  }
}
