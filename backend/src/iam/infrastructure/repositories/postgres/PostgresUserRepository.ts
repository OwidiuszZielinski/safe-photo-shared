import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRepository } from '@iam/application/ports/UserRepository.port';
import { User } from '@iam/domain/User';
import { UserEntity } from './entities/User.entity';

@Injectable()
export class PostgresUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  async upsert(user: User): Promise<User> {
    const entity = this.repository.create({
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles,
    });

    await this.repository.save(entity);
    return this.mapEntityToDomain(entity);
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.repository.findOne({
      where: { email },
    });

    if (!entity) {
      return null;
    }

    return this.mapEntityToDomain(entity);
  }

  async findById(id: string): Promise<User | null> {
    const entity = await this.repository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    return this.mapEntityToDomain(entity);
  }

  private mapEntityToDomain(entity: UserEntity): User {
    return new User({
      id: entity.id,
      email: entity.email,
      username: entity.username,
      firstName: entity.firstName,
      lastName: entity.lastName,
      roles: entity.roles,
    });
  }
}
