import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import type {
  AuthenticatedUser,
  RefreshJwtValidateResult,
} from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

@Injectable()
export class RefreshTokenGuard extends AuthGuard('jwt-refresh') {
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
