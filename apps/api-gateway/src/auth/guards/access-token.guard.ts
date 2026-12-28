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
/**
 * Защищает маршруты, доступные только при наличии действительного access JWT.
 */
@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {
  handleRequest<TUser = AuthenticatedUser>(
    err: Error | null,
    user: AuthenticatedUser | null,
  ): TUser {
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
/**
 * Получает идентификатор аутентифицированного пользователя
 * из объекта запроса, заполненного Passport.
 */
export const CurrentUserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string =>
    ctx.switchToHttp().getRequest<AuthedRequest>().user?.userId as string,
);
