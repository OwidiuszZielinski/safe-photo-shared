import { Injectable, Logger } from '@nestjs/common';
import { SSOClient } from '@iam/application/ports/SSOClient';
import { User } from '@iam/domain/User';
import { KCUserPayload } from '../types/UserPayload';

@Injectable()
export class InMemorySSOClient implements SSOClient {
  private readonly logger = new Logger(InMemorySSOClient.name);

  async authenticate(token: string): Promise<User | null> {
    try {
      const payload = this.decodeToken(token);

      if (!payload) {
        return null;
      }

      return this.mapToUser(payload);
    } catch (error) {
      this.logger.error('Failed to decode token', error);
      return null;
    }
  }

  private decodeToken(token: string): any {
    try {
      const parts = token.split('.');

      if (parts.length !== 3) {
        return null;
      }
      const payload = parts[1];
      const decoded = Buffer.from(payload, 'base64url').toString('utf-8');
      console.log(decoded);

      return JSON.parse(decoded);
    } catch (error) {
      this.logger.error('Error decoding token', error);
      return null;
    }
  }

  private mapToUser(payload: KCUserPayload): User {
    return new User({
      id: payload.sub || payload.userId || 'test-user-id',
      email: payload.email || 'test@example.com',
      username: payload.preferred_username || payload.username || 'testuser',
      firstName: payload.given_name || payload.firstName || 'Test',
      lastName: payload.family_name || payload.lastName || 'User',
      roles: payload.realm_access?.roles || payload.roles || ['user'],
    });
  }
}
