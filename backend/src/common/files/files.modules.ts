import { DynamicModule, Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { FileService } from './application/File.service';
import { FileDao } from './application/ports/FileDao';
import { PostgresFileDao } from './infrastructure/repositories/postgres/File.dao';
import { StoredFileEntity } from './infrastructure/repositories/postgres/entities/StoredFile.entity';
import { ObjectStorageModule } from '@common/files/infrastructure/object-storage/ObjectStorage.module';
import { StoredFileEntityMapper } from '@common/files/infrastructure/repositories/postgres/mappers/StoredFileEntity.mapper';

@Module({})
@Global()
export class FilesModule {
  static forRoot(storageType: 's3' | 'in-memory'): DynamicModule {
    return {
      controllers: [],
      module: FilesModule,
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forFeature([StoredFileEntity]),
        ObjectStorageModule.forRoot(storageType),
      ],
      providers: [
        FileService,
        StoredFileEntityMapper,
        { provide: FileDao, useClass: PostgresFileDao },
      ],
      exports: [FileService, ObjectStorageModule.forRoot(storageType)],
    };
  }
}
