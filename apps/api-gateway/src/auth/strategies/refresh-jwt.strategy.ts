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

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(config: CoreConfig) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          return (
            (request.cookies as Record<string, string | undefined>)?.[
              REFRESH_COOKIE_NAME
            ] ?? null
          );
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: config.jwtRefreshSecret,
    });
  }

  validate(payload: AuthenticatedUser): RefreshJwtValidateResult {
    return {
      user: payload,
      payload,
    };
  }
}
