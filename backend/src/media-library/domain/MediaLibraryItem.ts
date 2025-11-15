import {
  Timestamps,
  TimestampsData,
} from '@common/persistance/domain/Timestamps';
import { v4 as uuidv4 } from 'uuid';

export enum MediaItemStatus {
  ACTIVE = 'active',
  DELETED = 'deleted',
}

export type MediaItemFile = {
  id: string;
  mimetype: string;
  size: number;
};

export type MediaLibraryItemData = {
  id: string;
  fileId: string;
  userId: string;
  userEmail: string;
  title?: string;
  description?: string;
  tags?: string[];
  status: MediaItemStatus;
  file?: MediaItemFile;
  timestamps: TimestampsData;
};

export type CreateMediaLibraryItemData = {
  fileId: string;
  userId: string;
  userEmail: string;
  title?: string;
  description?: string;
  tags?: string[];
};

export type UpdateMediaLibraryItemData = {
  title?: string;
  description?: string;
  tags?: string[];
};

export class MediaLibraryItem {
  readonly id: string;
  readonly fileId: string;
  readonly userId: string;
  readonly userEmail: string;
  title?: string;
  description?: string;
  tags?: string[];
  status: MediaItemStatus;
  readonly file?: MediaItemFile;
  readonly timestamps: TimestampsData;

  constructor(data: MediaLibraryItemData) {
    this.id = data.id;
    this.fileId = data.fileId;
    this.userId = data.userId;
    this.userEmail = data.userEmail;
    this.title = data.title;
    this.description = data.description;
    this.tags = data.tags;
    this.status = data.status;
    this.file = data.file;
    this.timestamps = data.timestamps;
  }

  static create(data: CreateMediaLibraryItemData): MediaLibraryItem {
    return new MediaLibraryItem({
      id: uuidv4(),
      fileId: data.fileId,
      userId: data.userId,
      userEmail: data.userEmail,
      title: data.title,
      description: data.description,
      tags: data.tags,
      status: MediaItemStatus.ACTIVE,
      timestamps: Timestamps.create(),
    });
  }

  update(data: UpdateMediaLibraryItemData): void {
    if (data.title !== undefined) {
      this.title = data.title;
    }
    if (data.description !== undefined) {
      this.description = data.description;
    }
    if (data.tags !== undefined) {
      this.tags = data.tags;
    }
  }

  delete(): void {
    this.status = MediaItemStatus.DELETED;
  }

  addTag(tag: string): void {
    if (!this.tags) {
      this.tags = [];
    }
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
  }

  removeTag(tag: string): void {
    if (this.tags) {
      this.tags = this.tags.filter((t) => t !== tag);
    }
  }

  isOwnedBy(userId: string): boolean {
    return this.userId === userId;
  }

  toJSON(): MediaLibraryItemData {
    return {
      id: this.id,
      fileId: this.fileId,
      userId: this.userId,
      userEmail: this.userEmail,
      title: this.title,
      description: this.description,
      tags: this.tags,
      status: this.status,
      file: this.file,
      timestamps: this.timestamps,
    };
  }
}
