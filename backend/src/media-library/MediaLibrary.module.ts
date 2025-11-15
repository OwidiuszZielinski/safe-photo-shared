import { Module } from '@nestjs/common';
import { MediaLibraryController } from './controller/MediaLibrary.controller';
import { MediaLibraryService } from './application/MediaLibrary.service';
import { MediaLibraryItemRepository } from './application/ports/MediaItemRepository.port';
import { PostgresMediaLibraryItemRepository } from './infrastructure/repositories/postgres/PostgresMediaItem.repository';
import { SharedMediaItemRepository } from './application/ports/SharedItemRepository.port';
import { PostgresSharedMediaItemRepository } from './infrastructure/repositories/postgres/PostgresSharedMediaItem.repository';
import { DatabaseModule } from '@common/persistance/infrastructure/postgres/database.module';
import { MediaLibraryItemEntity } from './infrastructure/repositories/postgres/entities/MediaLibraryItem.entity';
import { SharedMediaItemEntity } from './infrastructure/repositories/postgres/entities/ShareMediaItems';
import { StoredFileEntity } from '@common/files/infrastructure/repositories/postgres/entities/StoredFile.entity';
import { MediaQueryService } from './query/MediaQuery.service';
import { MediaQueryController } from './query/MediaQuery.controller';

@Module({
  imports: [
    DatabaseModule.forFeature([
      StoredFileEntity,
      MediaLibraryItemEntity,
      SharedMediaItemEntity,
    ]),
  ],
  controllers: [MediaLibraryController, MediaQueryController],
  providers: [
    MediaLibraryService,
    MediaQueryService,
    {
      provide: MediaLibraryItemRepository,
      useClass: PostgresMediaLibraryItemRepository,
    },
    {
      provide: SharedMediaItemRepository,
      useClass: PostgresSharedMediaItemRepository,
    },
  ],
})
export class MediaLibaryModule {}
