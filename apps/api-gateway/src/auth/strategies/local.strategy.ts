import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { PassportStrategy } from '@nestjs/passport';

import { Strategy } from 'passport-local';
import { firstValueFrom } from 'rxjs';

import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import type { LoginDto } from '@app/common/dto/auth/input/login.dto';
import { handleRpcError } from '@app/common/exceptions';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

/**
 * Выполняет аутентификацию пользователя по email и паролю.
 *
 * Проверка учётных данных делегируется микросервису Users.
 * API Gateway получает только идентификатор аутентифицированного пользователяи не работает с хешами паролей и бизнес-логикой аутентификации.
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly usersClient: ClientProxy,
  ) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }
  /**
   * Передаёт учётные данные микросервису Users для проверки.
   * Выбрасывает ошибку аутентификации, если данные неверны или микросервис Users возвращает ошибку.
   */
  async validate(email: string, password: string): Promise<AuthenticatedUser> {
    const dto: LoginDto = { email, password };

    return firstValueFrom(
      this.usersClient
        .send<AuthenticatedUser>(AUTH_PATTERNS.VALIDATE_CREDENTIALS, dto)
        .pipe(handleRpcError()),
    );
  }
}
