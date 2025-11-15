/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { FileService } from '@common/files/application/File.service';
import { ConfigModule } from '@nestjs/config';
import { FileDao } from '@common/files/application/ports/FileDao';
import { InMemoryFileDao } from '@common/files/infrastructure/repositories/in-memory/InMemoryFile.dao';
import { AppMimeType } from '@common/files/domain/File';
import { ErrorMessages, Errors } from '@common/errors';
import { ObjectStorageModule } from '@common/files/infrastructure/object-storage/ObjectStorage.module';

jest.mock('uuid', () => ({
  v4: jest
    .fn()
    .mockReturnValueOnce('mock-uuid-1')
    .mockReturnValueOnce('mock-id-1'),
}));

describe('FileService (with InMemoryObjectStorage)', () => {
  let fileService: FileService;

  const mockUserId = 'mockuserId';

  const mockFile: Express.Multer.File = {
    filename: 'file',
    fieldname: 'file',
    originalname: 'test.png',
    mimetype: AppMimeType.PNG,
    size: 1234,
    buffer: Buffer.from('test file content'),
    encoding: '7bit',
    destination: '',
    path: '',
    stream: null as any,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ObjectStorageModule.forRoot('in-memory'),
        ConfigModule.forRoot(),
      ],
      providers: [FileService, { provide: FileDao, useClass: InMemoryFileDao }],
    }).compile();

    fileService = module.get(FileService);

    jest.clearAllMocks();
  });

  it('should upload a file and return metadata', async () => {
    const result = await fileService.upload(mockUserId, mockFile);

    expect(result).toEqual(
      expect.objectContaining({
        id: 'mock-id-1',
        name: 'mock-uuid-1-test.png',
        mimetype: AppMimeType.PNG,
        size: 1234,
        key: 'mock-uuid-1-test.png',
        timestamps: expect.any(Object),
        storageMetadata: expect.objectContaining({
          key: expect.any(String),
          bucket: expect.any(String),
          provider: expect.any(String),
        }),
      }),
    );
  });

  it('should delete an uploaded file successfully', async () => {
    const uploaded = await fileService.upload(mockUserId, mockFile);
    await expect(fileService.delete(uploaded.id)).resolves.toBeUndefined();
  });

  it('should throw if MIME type is not allowed', async () => {
    const invalidFile = {
      ...mockFile,
      mimetype: 'application/zip',
    };

    await expect(
      fileService.upload(mockUserId, invalidFile as any),
    ).rejects.toThrow(ErrorMessages.FileInvalidType);
  });

  it('should throw if file to delete does not exist', async () => {
    await expect(fileService.delete('non-existent-id')).rejects.toThrow(
      ErrorMessages.FileNotFound,
    );
  });
});
