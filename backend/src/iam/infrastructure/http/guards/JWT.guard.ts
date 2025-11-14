import { SSOClient } from '@iam/application/ports/SSOClient';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private readonly ssoClient: SSOClient) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.getToken(request);

    request.user = await this.authorize(token);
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
