import { Injectable } from '@nestjs/common';
import {
  MediaLibraryItem,
  CreateMediaLibraryItemData,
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
import { userInfo } from 'os';

@Injectable()
export class MediaLibraryService {
  constructor(
    private readonly mediaItemRepository: MediaLibraryItemRepository,
    private readonly sharedItemRepository: SharedMediaItemRepository,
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
    const mediaItem = await this.mediaItemRepository.findById(id);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }

    return mediaItem;
  }

  async updateMediaItem(
    id: string,
    user: User,
    data: UpdateMediaLibraryItemData,
  ): Promise<MediaLibraryItem> {
    const mediaItem = await this.mediaItemRepository.findById(id);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }

    mediaItem.update(data);
    return await this.mediaItemRepository.save(mediaItem);
  }

  async deleteMediaItem(id: string, user: User): Promise<MediaLibraryItem> {
    const mediaItem = await this.mediaItemRepository.findById(id);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }

    mediaItem.delete();
    return await this.mediaItemRepository.save(mediaItem);
  }

  async addTagToMediaItem(
    id: string,
    user: User,
    tag: string,
  ): Promise<MediaLibraryItem> {
    const mediaItem = await this.mediaItemRepository.findById(id);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }

    mediaItem.addTag(tag);
    return await this.mediaItemRepository.save(mediaItem);
  }

  async removeTagFromMediaItem(
    id: string,
    user: User,
    tag: string,
  ): Promise<MediaLibraryItem> {
    const mediaItem = await this.mediaItemRepository.findById(id);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }

    mediaItem.removeTag(tag);
    return await this.mediaItemRepository.save(mediaItem);
  }

  async shareMediaItem(
    user: User,
    data: CreateSharedMediaItemData,
  ): Promise<SharedMediaItem> {
    const mediaItem = await this.mediaItemRepository.findById(data.mediaItemId);

    if (!mediaItem) {
      throw Errors.notFound(ErrorMessages.MediaItemNotFound);
    }

    if (mediaItem.userId !== user.id) {
      throw Errors.forbidden(ErrorMessages.MediaItemNotOwner);
    }

    const existing =
      await this.sharedItemRepository.findByMediaItemIdAndSharedWithUserId(
        data.mediaItemId,
        data.sharedWithUserId,
      );

    if (existing) {
      throw Errors.invalid(ErrorMessages.MediaItemAlreadyShared);
    }

    const sharedItem = SharedMediaItem.create(user, data);
    return await this.sharedItemRepository.save(sharedItem);
  }
}
