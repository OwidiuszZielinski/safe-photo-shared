import { User } from '@iam/domain/User';

export abstract class UserRepository {
  abstract upsert(user: User): Promise<User>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
}
