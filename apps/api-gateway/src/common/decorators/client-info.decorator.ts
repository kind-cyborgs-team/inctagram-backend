import { ExecutionContext, createParamDecorator } from '@nestjs/common';

import type { Request } from 'express';

import type { ClientInfo } from '@app/common/dto/auth/auth.payloads';

// ip берём из req.ip (нужен trust proxy в main.ts)
export const GetClientInfo = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): ClientInfo => {
    const req = ctx.switchToHttp().getRequest<Request>();

    return {
      ip: req.ip ?? 'unknown',
      userAgent: req.headers['user-agent'] ?? '',
    };
  },
);
