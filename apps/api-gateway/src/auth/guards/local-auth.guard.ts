import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

/**
 * Запускает LocalStrategy при входе пользователя
 * и отклоняет запросы, в которых пользователь не прошёл аутентификацию.
 */
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  /**
   * Преобразует результат аутентификации Passport
   * в стандартное для приложения поведение при ошибках авторизации.
   */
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
