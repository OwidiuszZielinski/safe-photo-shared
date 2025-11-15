/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { MediaLibraryService } from './MediaLibrary.service';
import { MediaLibraryItemRepository } from './ports/MediaItemRepository.port';
import { SharedMediaItemRepository } from './ports/SharedItemRepository.port';
import { UserRepository } from '@iam/application/ports/UserRepository.port';
import { FileService } from '@common/files/application/File.service';
import { FileDao } from '@common/files/application/ports/FileDao';
import { InMemoryFileDao } from '@common/files/infrastructure/repositories/in-memory/InMemoryFile.dao';
import { ObjectStorageModule } from '@common/files/infrastructure/object-storage/ObjectStorage.module';
import { User } from '@iam/domain/User';
import { ErrorMessages } from '@common/errors';
import { AppMimeType } from '@common/files/domain/File';
import { InMemoryMediaLibraryItemRepository } from '../infrastructure/repositories/in-memory/InMemoryMediaItem.repository';
import { InMemorySharedMediaItemRepository } from '../infrastructure/repositories/in-memory/InMemorySharedItem.repository';
import { InMemoryUserRepository } from '@iam/infrastructure/repositories/in-memory/InMemoryUserRepostiory';

jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-' + Math.random().toString(36).substring(7)),
}));

describe('MediaLibraryService', () => {
  let service: MediaLibraryService;
  let mediaItemRepository: InMemoryMediaLibraryItemRepository;
  let sharedItemRepository: InMemorySharedMediaItemRepository;
  let userRepository: InMemoryUserRepository;
  let fileService: FileService;

  const mockUser: User = {
    id: 'user-1',
    email: 'user1@example.com',
  } as User;

  const mockSharedWithUser: User = {
    id: 'user-2',
    email: 'user2@example.com',
  } as User;

  const mockFile: Express.Multer.File = {
    filename: 'file',
    fieldname: 'file',
    originalname: 'test-image.png',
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
      providers: [
        MediaLibraryService,
        FileService,
        {
          provide: MediaLibraryItemRepository,
          useClass: InMemoryMediaLibraryItemRepository,
        },
        {
          provide: SharedMediaItemRepository,
          useClass: InMemorySharedMediaItemRepository,
        },
        {
          provide: UserRepository,
          useClass: InMemoryUserRepository,
        },
        {
          provide: FileDao,
          useClass: InMemoryFileDao,
        },
      ],
    }).compile();

    service = module.get<MediaLibraryService>(MediaLibraryService);
    fileService = module.get<FileService>(FileService);
    mediaItemRepository = module.get(MediaLibraryItemRepository);
    sharedItemRepository = module.get(SharedMediaItemRepository);
    userRepository = module.get(UserRepository);

    await userRepository.upsert(mockUser);
    await userRepository.upsert(mockSharedWithUser);
  });

  afterEach(() => {
    mediaItemRepository.clear();
    sharedItemRepository.clear();
    jest.clearAllMocks();
  });

  describe('uploadAndCreate', () => {
    it('should upload a file and create a media library item', async () => {
      const result = await service.uploadAndCreate(mockUser, mockFile);

      expect(result).toMatchObject({
        userId: mockUser.id,
        userEmail: mockUser.email,
        title: mockFile.originalname,
      });
      expect(result.id).toBeDefined();
      expect(result.fileId).toBeDefined();
    });

    it('should save the created item to the repository', async () => {
      const result = await service.uploadAndCreate(mockUser, mockFile);
      const savedItem = await mediaItemRepository.findById(result.id);

      expect(savedItem).toBeDefined();
      expect(savedItem?.id).toBe(result.id);
    });

    it('should actually upload the file to storage', async () => {
      const result = await service.uploadAndCreate(mockUser, mockFile);

      expect(result.fileId).toBeDefined();
    });
  });

  describe('getMediaItemById', () => {
    it('should return a media item when user is the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const result = await service.getMediaItemById(mockUser, item.id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(item.id);
    });

    it('should throw not found error when item does not exist', async () => {
      await expect(
        service.getMediaItemById(mockUser, 'non-existent-id'),
      ).rejects.toThrow(ErrorMessages.MediaItemNotFound);
    });

    it('should throw forbidden error when user is not the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const otherUser = { ...mockSharedWithUser };

      await expect(
        service.getMediaItemById(otherUser, item.id),
      ).rejects.toThrow(ErrorMessages.MediaItemNotOwner);
    });
  });

  describe('updateMediaItem', () => {
    it('should update a media item when user is the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const updateData = { title: 'Updated Title' };

      const result = await service.updateMediaItem(
        item.id,
        mockUser,
        updateData,
      );

      expect(result.title).toBe('Updated Title');
    });

    it('should throw not found error when item does not exist', async () => {
      await expect(
        service.updateMediaItem('non-existent-id', mockUser, {
          title: 'New Title',
        }),
      ).rejects.toThrow(ErrorMessages.MediaItemNotFound);
    });

    it('should throw forbidden error when user is not the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const otherUser = { ...mockSharedWithUser };

      await expect(
        service.updateMediaItem(item.id, otherUser, { title: 'New Title' }),
      ).rejects.toThrow(ErrorMessages.MediaItemNotOwner);
    });
  });

  describe('deleteMediaItem', () => {
    it('should delete a media item when user is the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const result = await service.deleteMediaItem(item.id, mockUser);

      expect(result.id).toBe(item.id);
      expect(result.timestamps.deletedAt).toBeDefined();
    });

    it('should throw not found error when item does not exist', async () => {
      await expect(
        service.deleteMediaItem('non-existent-id', mockUser),
      ).rejects.toThrow(ErrorMessages.MediaItemNotFound);
    });

    it('should throw forbidden error when user is not the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const otherUser = { ...mockSharedWithUser };

      await expect(service.deleteMediaItem(item.id, otherUser)).rejects.toThrow(
        ErrorMessages.MediaItemNotOwner,
      );
    });
  });

  describe('shareMediaItem', () => {
    it('should share a media item with another user', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);

      const result = await service.shareMediaItem(mockUser, item.id, {
        sharedWithUserEmail: mockSharedWithUser.email,
      });

      expect(result).toBeDefined();
      expect(result.mediaItemId).toBe(item.id);
      expect(result.sharedWithUserId).toBe(mockSharedWithUser.id);
    });

    it('should share a media item with expiration date', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const expiresAt = new Date(Date.now() + 86400000); // 1 day from now

      const result = await service.shareMediaItem(mockUser, item.id, {
        sharedWithUserEmail: mockSharedWithUser.email,
        expiresAt,
      });

      expect(result.expiresAt).toEqual(expiresAt);
    });

    it('should throw not found error when media item does not exist', async () => {
      await expect(
        service.shareMediaItem(mockUser, 'non-existent-id', {
          sharedWithUserEmail: mockSharedWithUser.email,
        }),
      ).rejects.toThrow(ErrorMessages.MediaItemNotFound);
    });

    it('should throw forbidden error when user is not the owner', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);
      const otherUser = { ...mockSharedWithUser };

      await expect(
        service.shareMediaItem(otherUser, item.id, {
          sharedWithUserEmail: mockUser.email,
        }),
      ).rejects.toThrow(ErrorMessages.MediaItemNotOwner);
    });

    it('should throw not found error when shared with user does not exist', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);

      await expect(
        service.shareMediaItem(mockUser, item.id, {
          sharedWithUserEmail: 'nonexistent@example.com',
        }),
      ).rejects.toThrow(ErrorMessages.UserNotFound);
    });

    it('should throw invalid error when item is already shared with user', async () => {
      const item = await service.uploadAndCreate(mockUser, mockFile);

      await service.shareMediaItem(mockUser, item.id, {
        sharedWithUserEmail: mockSharedWithUser.email,
      });

      await expect(
        service.shareMediaItem(mockUser, item.id, {
          sharedWithUserEmail: mockSharedWithUser.email,
        }),
      ).rejects.toThrow(ErrorMessages.MediaItemAlreadyShared);
    });
  });
});
