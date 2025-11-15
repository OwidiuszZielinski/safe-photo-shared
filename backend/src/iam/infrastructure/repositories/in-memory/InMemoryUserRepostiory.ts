import { Injectable } from '@nestjs/common';
import { UserRepository } from '@iam/application/ports/UserRepository.port';
import { User } from '@iam/domain/User';

@Injectable()
export class InMemoryUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();
  private emailIndex: Map<string, string> = new Map();

  async upsert(user: User): Promise<User> {
    const existingUser = this.users.get(user.id);
    if (existingUser && existingUser.email !== user.email) {
      this.emailIndex.delete(existingUser.email);
    }

    this.users.set(user.id, user);
    this.emailIndex.set(user.email, user.id);

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const userId = this.emailIndex.get(email);
    if (!userId) {
      return null;
    }
    return this.users.get(userId) || null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }
}
