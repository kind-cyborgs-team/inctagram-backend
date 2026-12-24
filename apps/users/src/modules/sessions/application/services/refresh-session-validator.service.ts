import { Injectable } from '@nestjs/common';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import {
  RefreshSessionValidator,
  type ValidatedRefresh,
} from '../ports/refresh-session-validator';
import { SessionsRepository } from '../ports/sessions.repository';
import { TokensService } from '../ports/tokens.service';

@Injectable()
export class RefreshSessionValidatorService extends RefreshSessionValidator {
  constructor(
    private readonly tokensService: TokensService,
    private readonly sessionsRepository: SessionsRepository,
    private readonly cryptoService: CryptoService,
  ) {
    super();
  }

  async validate(refreshToken: string): Promise<ValidatedRefresh> {
    const payload = await this.tokensService.verifyRefresh(refreshToken);
    const session = await this.sessionsRepository.findById(payload.deviceId);

    if (
      !session ||
      session.userId !== payload.userId ||
      session.expiresAt.getTime() < Date.now()
    ) {
      throw authErrors.unauthorized();
    }

    const tokenHash = this.cryptoService.sha256(refreshToken);

    // Токен валиден по подписи, но это не последний выданный: его уже
    // обменяли (повтор или кража). Закрываем сессию целиком
    if (tokenHash !== session.refreshTokenHash) {
      await this.sessionsRepository.deleteById(session.id);
      throw authErrors.unauthorized();
    }

    return { payload, session, tokenHash };
  }
}
