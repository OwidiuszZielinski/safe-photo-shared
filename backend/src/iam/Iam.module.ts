import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SSOClient } from '@iam/application/ports/SSOClient';
import { KeycloakSSOClient } from '@iam/infrastructure/sso/keycloak/KeycloakSSOClient';
import { InMemorySSOClient } from '@iam/infrastructure/sso/in-memory/InMemorySSOClient';
import { JwtGuard } from '@iam/infrastructure/http/guards/JWT.guard';
import { IamController } from './controller/Iam.controller';
import { UserRepository } from './application/ports/UserRepository.port';
import { PostgresUserRepository } from './infrastructure/repositories/postgres/PostgresUserRepository';
import { DatabaseModule } from '@common/persistance/infrastructure/postgres/database.module';
import { UserEntity } from './infrastructure/repositories/postgres/entities/User.entity';

@Module({
  controllers: [IamController],
  imports: [ConfigModule, DatabaseModule.forFeature([UserEntity])],
  providers: [
    {
      provide: SSOClient,
      useFactory: (configService: ConfigService) => {
        const ssoProvider = configService.get<string>(
          'SSO_PROVIDER',
          'inmemory',
        );

        if (ssoProvider === 'inmemory') {
          return new InMemorySSOClient();
        }

        return new KeycloakSSOClient(configService);
      },
      inject: [ConfigService],
    },
    JwtGuard,
    { provide: UserRepository, useClass: PostgresUserRepository },
  ],
  exports: [SSOClient, JwtGuard, UserRepository],
})
@Global()
export class IamModule {}
