import {
  ExecutionContext,
  Injectable,
  createParamDecorator,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import type { Request } from 'express';

import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

type AuthedRequest = Request & { user?: AuthenticatedUser };

@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {
  handleRequest<TUser = AuthenticatedUser>(
    err: Error | null,
    user: AuthenticatedUser | null,
    info: unknown,
  ): TUser {
    if (info) {
      // info can be used for debugging
    }
    if (err || !user) {
      throw (
        err ||
        new DomainException({
          code: DomainExceptionCode.Unauthorized,
          message: 'Unauthorized',
        })
      );
    }
    return user as TUser;
  }
}

export const CurrentUserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string =>
    ctx.switchToHttp().getRequest<AuthedRequest>().user?.userId as string,
);
