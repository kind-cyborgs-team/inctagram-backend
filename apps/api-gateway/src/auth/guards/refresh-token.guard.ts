import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import type {
  AuthenticatedUser,
  RefreshJwtValidateResult,
} from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

/**
 * Защищает маршруты, для которых требуется действительный refresh JWT.
 * Передаёт контроллеру данные аутентифицированного пользователя
 * и исходную полезную нагрузку токена.
 */
@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {
  /**
   * Сохраняет проверенные данные пользователя и JWT в объекте запроса.
   * Оба значения необходимы для ротации refresh-токена и проверки сессии.
   */
  handleRequest<TUser = AuthenticatedUser>(
    err: Error | null,
    result: RefreshJwtValidateResult | null,
    info: unknown,
    context: ExecutionContext,
  ): TUser {
    if (info) {
      // info can be used for debugging
    }

    if (err || !result) {
      throw (
        err ||
        new DomainException({
          code: DomainExceptionCode.Unauthorized,
          message: 'Unauthorized',
        })
      );
    }

    const request = context.switchToHttp().getRequest<{
      user: AuthenticatedUser;
      refreshTokenJWTPayload: RefreshJwtValidateResult['payload'];
    }>();
    request.user = result.user;
    request.refreshTokenJWTPayload = result.payload;

    return result.user as TUser;
  }
}
