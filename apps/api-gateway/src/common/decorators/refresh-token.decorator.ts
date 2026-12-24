import { ExecutionContext, createParamDecorator } from '@nestjs/common';

import type { Request } from 'express';

import { REFRESH_COOKIE_NAME } from '@app/common/constants/auth.constants';
import {
  DomainException,
  DomainExceptionCode,
  Extension,
} from '@app/common/exceptions';

// Достаёт refresh из cookie; нет токена -> 401 ещё в gateway
export const RefreshToken = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string => {
    const req = ctx.switchToHttp().getRequest<Request>();
    const token = (req.cookies as Record<string, string | undefined>)?.[
      REFRESH_COOKIE_NAME
    ];

    if (!token) {
      throw new DomainException({
        code: DomainExceptionCode.Unauthorized,
        message: 'Refresh token is missing',
        errorsMessages: [
          new Extension('Refresh token is missing', 'refreshToken'),
        ],
      });
    }

    return token;
  },
);
