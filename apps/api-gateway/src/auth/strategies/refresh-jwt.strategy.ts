import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { REFRESH_COOKIE_NAME } from '@app/common/constants/auth.constants';
import { CoreConfig } from '@app/common/core';
import type {
  AuthenticatedUser,
  RefreshJwtValidateResult,
} from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

/**
 * Проверяет refresh JWT, извлечённый из HTTP-only cookie.
 * Сохраняет данные токена, необходимые для ротации refresh-токенов
 * и проверки пользовательской сессии.
 */
@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(config: CoreConfig) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) =>
          (request.cookies as Record<string, string | undefined>)?.[
            REFRESH_COOKIE_NAME
          ] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: config.jwtRefreshSecret,
    });
  }
  /**
   * Сохраняет как данные аутентифицированного пользователя, так и исходную
   * полезную нагрузку JWT. Она понадобится для определения и проверки сессии
   * при обновлении токенов.
   */
  validate(payload: unknown): RefreshJwtValidateResult {
    if (
      !payload ||
      typeof payload !== 'object' ||
      !('userId' in payload) ||
      typeof payload.userId !== 'string' ||
      !payload.userId.trim() ||
      !('deviceId' in payload) ||
      typeof payload.deviceId !== 'string' ||
      !payload.deviceId.trim()
    ) {
      throw new DomainException({
        code: DomainExceptionCode.Unauthorized,
        message: 'Unauthorized',
      });
    }

    const authenticatedUser: AuthenticatedUser = {
      userId: payload.userId,
      deviceId: payload.deviceId,
    };

    return {
      user: authenticatedUser,
      payload: authenticatedUser,
    };
  }
}
