import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SSOClient } from '@iam/application/ports/SSOClient';
import { KeycloakSSOClient } from '@iam/infrastructure/sso/keycloak/KeycloakSSOClient';
import { InMemorySSOClient } from '@iam/infrastructure/sso/in-memory/InMemorySSOClient';
import { JwtGuard } from '@iam/infrastructure/http/guards/JWT.guard';
import { IamController } from './controller/Iam.controller';

@Module({
  controllers: [IamController],
  imports: [ConfigModule],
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
  ],
  exports: [SSOClient, JwtGuard],
})
@Global()
export class IamModule {}
