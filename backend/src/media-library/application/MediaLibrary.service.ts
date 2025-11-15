import { Injectable } from '@nestjs/common';
import {
  MediaLibraryItem,
  UpdateMediaLibraryItemData,
} from '../domain/MediaLibraryItem';
import {
  SharedMediaItem,
  CreateSharedMediaItemData,
} from '../domain/SharedMediaItem';
import { ErrorMessages, Errors } from '@common/errors';
import { MediaLibraryItemRepository } from './ports/MediaItemRepository.port';
import { SharedMediaItemRepository } from './ports/SharedItemRepository.port';
import { User } from '@iam/domain/User';
import { FileService } from '@common/files/application/File.service';
import { UserRepository } from '@iam/application/ports/UserRepository.port';

@Injectable()
export class MediaLibraryService {
  constructor(
    private readonly mediaItemRepository: MediaLibraryItemRepository,
    private readonly sharedItemRepository: SharedMediaItemRepository,
    private readonly userRepository: UserRepository,
    private readonly files: FileService,
  ) {}

  async uploadAndCreate(
    user: User,
    file: Express.Multer.File,
  ): Promise<MediaLibraryItem> {
    const storedFile = await this.files.upload(user.id, file);

    const item = MediaLibraryItem.create({
      userId: user.id,
      userEmail: user.email,
      fileId: storedFile.id,
      title: file.originalname,
    });

    return this.mediaItemRepository.save(item);
  }

  async getMediaItemById(
    user: User,
    id: string,
  ): Promise<MediaLibraryItem | null> {
    const mediaItem = await this.findMediaItemById(id);
    this.assertOwnership(mediaItem, user);
    return mediaItem;
  }

  async updateMediaItem(
    id: string,
    user: User,
    data: UpdateMediaLibraryItemData,
  ): Promise<MediaLibraryItem> {
    const mediaItem = await this.findMediaItemById(id);
    this.assertOwnership(mediaItem, user);

    mediaItem.update(data);
    return await this.mediaItemRepository.save(mediaItem);
  }

  async deleteMediaItem(id: string, user: User): Promise<MediaLibraryItem> {
    const mediaItem = await this.findMediaItemById(id);
    this.assertOwnership(mediaItem, user);

    mediaItem.delete();
    return await this.mediaItemRepository.save(mediaItem);
  }

  async addTagToMediaItem(
    id: string,
    user: User,
    tag: string,
  ): Promise<MediaLibraryItem> {
    const mediaItem = await this.findMediaItemById(id);
    this.assertOwnership(mediaItem, user);

    mediaItem.addTag(tag);
    return await this.mediaItemRepository.save(mediaItem);
  }

  async removeTagFromMediaItem(
    id: string,
    user: User,
    tag: string,
  ): Promise<MediaLibraryItem> {
    const mediaItem = await this.findMediaItemById(id);
    this.assertOwnership(mediaItem, user);

    mediaItem.removeTag(tag);
    return await this.mediaItemRepository.save(mediaItem);
  }

  async shareMediaItem(
    user: User,
    itemId: string,
    data: {
      sharedWithUserEmail: string;
      expiresAt?: Date;
    },
  ): Promise<SharedMediaItem> {
    const mediaItem = await this.findMediaItemById(itemId);
    this.assertOwnership(mediaItem, user);

    const sharedWithUser = await this.userRepository.findByEmail(
      data.sharedWithUserEmail,
    );

    if (!sharedWithUser) {
      throw Errors.notFound(ErrorMessages.UserNotFound);
    }

    const existing =
      await this.sharedItemRepository.findByMediaItemIdAndSharedWithUserId(
        itemId,
        sharedWithUser.id,
      );

    if (existing) {
      throw Errors.invalid(ErrorMessages.MediaItemAlreadyShared);
    }

    const sharedItem = SharedMediaItem.create(user, {
      mediaItemId: itemId,
      sharedWithUserId: sharedWithUser.id,
      expiresAt: data.expiresAt,
    });

    return await this.sharedItemRepository.save(sharedItem);
  }

  private async findMediaItemById(id: string): Promise<MediaLibraryItem> {
    const mediaItem = await this.mediaItemRepository.findById(id);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    return mediaItem;
  }

  private assertOwnership(mediaItem: MediaLibraryItem, user: User): void {
    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }
  }
}
