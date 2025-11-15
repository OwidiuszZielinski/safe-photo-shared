import { Module, Provider, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ObjectStorage } from '@common/files/application/ports/ObjectStorage';
import { S3ObjectStorage } from './s3/S3ObjectStorage';
import { InMemoryObjectStorage } from './in-memory/InMemoryObjectStorage';
import { S3ClientFactory } from '@common/files/infrastructure/object-storage/s3/S3Client.factory';

@Module({})
export class ObjectStorageModule {
  static forRoot(storageType: 's3' | 'in-memory'): DynamicModule {
    let providers: Provider[];

    if (storageType === 's3') {
      providers = [
        S3ClientFactory,
        {
          provide: ObjectStorage,
          inject: [S3ClientFactory, ConfigService],
          useFactory: (s3Factory: S3ClientFactory, config: ConfigService) => {
            const client = s3Factory.create();
            return new S3ObjectStorage(client, config);
          },
        },
      ];
    } else {
      providers = [
        {
          provide: ObjectStorage,
          useClass: InMemoryObjectStorage,
        },
      ];
    }

    return {
      module: ObjectStorageModule,
      imports: [ConfigModule],
      providers,
      exports: [ObjectStorage],
    };
  }
}
