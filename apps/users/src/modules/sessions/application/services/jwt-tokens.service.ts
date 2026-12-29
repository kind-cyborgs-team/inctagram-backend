import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { randomUUID } from 'crypto';

import { CoreConfig } from '@app/common/core';

import {
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL,
} from '../../../../../shared/auth.constants';
import { authErrors } from '../../../../../shared/auth.errors';
import {
  type AccessTokenPayload,
  type RefreshTokenPayload,
  type SignedRefreshToken,
  TokensService,
} from '../ports/tokens.service';

@Injectable()
export class JwtTokensService extends TokensService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: CoreConfig,
  ) {
    super();
  }

  signAccess(payload: AccessTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: this.config.jwtAccessSecret,
      expiresIn: ACCESS_TOKEN_TTL,
    });
  }

  async signRefresh(
    payload: Omit<RefreshTokenPayload, 'jti'>,
  ): Promise<SignedRefreshToken> {
    const token = await this.jwtService.signAsync(
      { ...payload, jti: randomUUID() },
      { secret: this.config.jwtRefreshSecret, expiresIn: REFRESH_TOKEN_TTL },
    );

    // iat/exp в секундах; именно iat станет Session.lastActive
    const { iat, exp } = this.jwtService.decode<{ iat: number; exp: number }>(
      token,
    );

    return {
      token,
      issuedAt: new Date(iat * 1000),
      expiresAt: new Date(exp * 1000),
    };
  }

  async verifyRefresh(token: string): Promise<RefreshTokenPayload> {
    try {
      const { userId, deviceId, jti } =
        await this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
          secret: this.config.jwtRefreshSecret,
        });

      return { userId, deviceId, jti };
    } catch {
      throw authErrors.unauthorized();
    }
  }
}
