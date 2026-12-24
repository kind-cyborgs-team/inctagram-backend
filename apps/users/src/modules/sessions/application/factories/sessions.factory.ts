import { Injectable } from '@nestjs/common';

import { randomUUID } from 'crypto';
import { UAParser } from 'ua-parser-js';

import { REFRESH_TOKEN_TTL_MS } from '@app/common/constants/auth.constants';
import type { ClientInfo } from '@app/common/dto/auth/auth.payloads';

// refreshTokenHash дописывается позже, когда подписан refresh-токен
export type NewSessionDraft = {
  id: string; // = deviceId
  userId: string;
  ip: string;
  browserName: string;
  browserVersion: string;
  deviceName: string;
  osName: string;
  osVersion: string;
  deviceType: string;
  lastActive: Date;
  expiresAt: Date;
};

@Injectable()
export class SessionsFactory {
  createDraft(userId: string, client: ClientInfo): NewSessionDraft {
    const ua = new UAParser(client.userAgent).getResult();
    const now = new Date();

    return {
      id: randomUUID(),
      userId,
      ip: client.ip,
      browserName: ua.browser.name ?? 'Unknown',
      browserVersion: ua.browser.version ?? 'Unknown',
      deviceName:
        ua.device.model ?? ua.device.vendor ?? ua.os.name ?? 'Unknown',
      osName: ua.os.name ?? 'Unknown',
      osVersion: ua.os.version ?? 'Unknown',
      deviceType: ua.device.type ?? 'desktop',
      lastActive: now,
      expiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_MS),
    };
  }
}
