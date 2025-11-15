import { Module } from '@nestjs/common';

import { IamModule } from '@iam/Iam.module';
import { MediaLibaryModule } from './media-library/MediaLibrary.module';
import { DatabaseModule } from '@common/persistance/infrastructure/postgres/database.module';
import { ConfigModule } from '@nestjs/config';
import { FilesModule } from '@common/files/files.modules';

@Module({
  imports: [
    DatabaseModule.forRootAsync(),
    ConfigModule.forRoot({ isGlobal: true }),
    IamModule,
    MediaLibaryModule,
    FilesModule.forRoot('s3'),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
