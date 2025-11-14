import { User } from '@iam/domain/User';

export abstract class SSOClient {
  abstract authenticate(token: string): Promise<User | null>;
}
