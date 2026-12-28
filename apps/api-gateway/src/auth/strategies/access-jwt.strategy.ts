import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

import { CoreConfig } from '@app/common/core';
import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';

@Injectable()
export class AccessJwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: CoreConfig) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.jwtAccessSecret,
    });
  }

  validate(payload: { userId: string }): AuthenticatedUser {
    return { userId: payload.userId };
  }
}
