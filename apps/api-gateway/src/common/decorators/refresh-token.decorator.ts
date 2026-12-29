import { ExecutionContext, createParamDecorator } from '@nestjs/common';

import type { Request } from 'express';

import { REFRESH_COOKIE_NAME } from '@app/common/constants/auth.constants';

export const RefreshToken = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string | undefined => {
    const req = ctx.switchToHttp().getRequest<Request>();
    return (req.cookies as Record<string, string | undefined>)?.[
      REFRESH_COOKIE_NAME
    ];
  },
);
