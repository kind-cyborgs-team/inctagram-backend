import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

import { CoreConfig } from '@app/common/core';
import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

/**
 * Проверяет access JWT, переданный в заголовке Authorization в формате Bearer.
 * Извлекает идентификатор пользователя из полезной нагрузки токена.
 */
@Injectable()
export class AccessJwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: CoreConfig) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.jwtAccessSecret,
    });
  }
  /**
   * Преобразует проверенную полезную нагрузку JWT в контекст пользователя приложения.
   * Passport вызывает этот метод только после проверки подписи и срока действия токена.
   */
  validate(payload: unknown): AuthenticatedUser {
    if (
      !payload ||
      typeof payload !== 'object' ||
      !('userId' in payload) ||
      typeof payload.userId !== 'string' ||
      !payload.userId.trim()
    ) {
      throw new DomainException({
        code: DomainExceptionCode.Unauthorized,
        message: 'Unauthorized',
      });
    }

    return { userId: payload.userId };
  }
}
