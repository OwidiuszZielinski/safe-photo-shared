import { DynamicModule, Type } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';

export class DatabaseModule {
  public static forRootAsync(): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            type: 'postgres',
            url: configService.get('DB_URL'),
            autoLoadEntities: true,
            synchronize: false,
            migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
            migrationsRun: true,
          }),
        }),
      ],
      providers: [],
    };
  }

  public static forFeature(entities: Type<any>[]): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [TypeOrmModule.forFeature(entities)],
      providers: [],
      exports: [TypeOrmModule],
    };
  }
}
