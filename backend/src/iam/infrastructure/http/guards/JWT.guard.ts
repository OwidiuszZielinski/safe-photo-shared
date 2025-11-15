import { SSOClient } from '@iam/application/ports/SSOClient';
import { UserRepository } from '@iam/application/ports/UserRepository.port';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    private readonly ssoClient: SSOClient,
    private readonly userRepo: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.getToken(request);

    const user = await this.authorize(token);

    await this.userRepo.upsert(user);

    request.user = user;
    return true;
  }

  private getToken(request: Request): string {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('No authorization header provided');
    }

    const [bearer, token] = authHeader.split(' ');

    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid authorization header format');
    }

    return token;
  }

  private async authorize(token: string) {
    const user = await this.ssoClient.authenticate(token);
    if (!user) {
      throw new UnauthorizedException('Unauthorized');
    }
    return user;
  }
}
