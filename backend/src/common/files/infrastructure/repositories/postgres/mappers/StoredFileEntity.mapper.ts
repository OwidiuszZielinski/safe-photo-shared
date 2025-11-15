import { EntityMapperBase } from '@common/persistance/infrastructure/postgres/EntityMapperBase';
import { Injectable } from '@nestjs/common';
import { File as DomainFile } from '@common/files/domain/File';
import { StoredFileEntity } from '@common/files/infrastructure/repositories/postgres/entities/StoredFile.entity';
import { DeepPartial } from 'typeorm';

@Injectable()
export class StoredFileEntityMapper extends EntityMapperBase<
  StoredFileEntity,
  DomainFile
> {
  public toEntity(domainFile: DomainFile): StoredFileEntity {
    return Object.assign(
      new StoredFileEntity(),
      this.propertiesFrom(domainFile),
    );
  }

  private propertiesFrom(item: DomainFile): DeepPartial<StoredFileEntity> {
    return {
      id: item.id,
      name: item.name,
      ownerId: item.ownerId,
      mimetype: item.mimetype,
      size: item.size,
      key: item.key,
      fileMetadata: item.fileMetadata,
      storageMetadata: item.storageMetadata,
      timestamps: item.timestamps,
    };
  }

  public toDomainModel(entity: StoredFileEntity): DomainFile {
    return {
      id: entity.id,
      ownerId: entity.ownerId,
      name: entity.name,
      mimetype: entity.mimetype,
      size: entity.size,
      key: entity.key,
      fileMetadata: entity.fileMetadata || null,
      storageMetadata: entity.storageMetadata || null,
      timestamps: entity.timestamps,
    };
  }
}
