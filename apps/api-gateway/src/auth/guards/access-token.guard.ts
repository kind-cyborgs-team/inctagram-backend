import {
  CanActivate,
  ExecutionContext,
  Injectable,
  createParamDecorator,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import type { Request } from 'express';

import { CoreConfig } from '@app/common/core';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

type AuthedRequest = Request & { userId?: string };

// Access проверяем сами, без похода в users на каждый запрос
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: CoreConfig,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw this.unauthorized();
    }

    try {
      const payload = await this.jwtService.verifyAsync<{ userId: string }>(
        token,
        { secret: this.config.jwtAccessSecret },
      );
      req.userId = payload.userId;

      return true;
    } catch {
      throw this.unauthorized();
    }
  }

  private unauthorized(): DomainException {
    return new DomainException({
      code: DomainExceptionCode.Unauthorized,
      message: 'Unauthorized',
    });
  }
}

export const CurrentUserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string =>
    ctx.switchToHttp().getRequest<AuthedRequest>().userId as string,
);
