import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SSOClient } from '@iam/application/ports/SSOClient';
import { User } from '@iam/domain/User';
import axios from 'axios';

@Injectable()
export class KeycloakSSOClient implements SSOClient {
  private readonly logger = new Logger(KeycloakSSOClient.name);
  private readonly keycloakUrl: string;
  private readonly realm: string;

  constructor(private readonly configService: ConfigService) {
    this.keycloakUrl = this.configService.get<string>(
      'KEYCLOAK_URL',
      'http://localhost:8080',
    );
    this.realm = this.configService.get<string>('KEYCLOAK_REALM', 'master');
  }

  async authenticate(token: string): Promise<User | null> {
    try {
      const url = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/userinfo`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 5000,
      });

      if (response.status === 200) {
        return this.mapToUser(response.data);
      }

      return null;
    } catch (error) {
      this.logger.error('Failed to authenticate with Keycloak', error);
      return null;
    }
  }

  private mapToUser(keycloakUser): User {
    return new User({
      id: keycloakUser.sub,
      email: keycloakUser.email,
      username: keycloakUser.preferred_username,
      firstName: keycloakUser.given_name,
      lastName: keycloakUser.family_name,
      roles: keycloakUser.realm_access?.roles || [],
    });
  }
}
