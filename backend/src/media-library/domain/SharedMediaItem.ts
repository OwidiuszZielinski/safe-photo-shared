import {
  Timestamps,
  TimestampsData,
} from '@common/persistance/domain/Timestamps';
import { MediaLibraryItem } from './MediaLibraryItem';
import { v4 as uuidv4 } from 'uuid';
import { ErrorMessages, Errors } from '@common/errors';
import { User } from '@iam/domain/User';

export type SharedMediaItemData = {
  id: string;
  mediaItemId: string;
  ownerId: string;
  sharedWithUserId: string;
  mediaItem?: MediaLibraryItem;
  timestamps: TimestampsData;
};

export type CreateSharedMediaItemData = {
  mediaItemId: string;
  sharedWithUserId: string;
};

export class SharedMediaItem {
  readonly id: string;
  readonly mediaItemId: string;
  readonly ownerId: string;
  readonly sharedWithUserId: string;
  readonly mediaItem?: MediaLibraryItem;
  readonly timestamps: TimestampsData;

  constructor(data: SharedMediaItemData) {
    this.id = data.id;
    this.mediaItemId = data.mediaItemId;
    this.ownerId = data.ownerId;
    this.sharedWithUserId = data.sharedWithUserId;
    this.mediaItem = data.mediaItem;
    this.timestamps = data.timestamps;
  }

  static create(user: User, data: CreateSharedMediaItemData): SharedMediaItem {
    return new SharedMediaItem({
      id: uuidv4(),
      mediaItemId: data.mediaItemId,
      ownerId: user.id,
      sharedWithUserId: data.sharedWithUserId,
      timestamps: Timestamps.create(),
    });
  }

  isSharedWith(userId: string): boolean {
    return this.sharedWithUserId === userId;
  }

  isOwnedBy(userId: string): boolean {
    return this.ownerId === userId;
  }

  canBeAccessedBy(userId: string): boolean {
    return this.isOwnedBy(userId) || this.isSharedWith(userId);
  }

  toJSON(): SharedMediaItemData {
    return {
      id: this.id,
      mediaItemId: this.mediaItemId,
      ownerId: this.ownerId,
      sharedWithUserId: this.sharedWithUserId,
      mediaItem: this.mediaItem,
      timestamps: this.timestamps,
    };
  }
}
