import type { Response } from 'supertest';

import { REFRESH_COOKIE_NAME } from '@app/common/constants/auth.constants';

import type { MailService } from '../../../users/src/modules/mail/mail.service';

export type TestMailStore = {
  confirmationCodes: Map<string, string>;
  recoveryCodes: Map<string, string>;
};

export type TestDevice = {
  deviceId: string;
  ip: string;
  lastActive: string;
  browserName: string;
  browserVersion: string;
  deviceName: string;
  osName: string;
  osVersion: string;
  deviceType: string;
};

export type TestSessionsView = {
  current: TestDevice;
  others: TestDevice[];
};

export function parseSessionsView(value: unknown): TestSessionsView {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('current' in value) ||
    !('others' in value) ||
    !Array.isArray(value.others)
  ) {
    throw new Error('Invalid sessions response');
  }

  return value as TestSessionsView;
}

export function createMailServiceMock(store: TestMailStore) {
  return {
    sendEmailConfirmation: jest.fn(
      (email: string, code: string): Promise<void> => {
        store.confirmationCodes.set(email, code);
        return Promise.resolve();
      },
    ),
    sendPasswordRecovery: jest.fn(
      (email: string, code: string): Promise<void> => {
        store.recoveryCodes.set(email, code);
        return Promise.resolve();
      },
    ),
  } satisfies Pick<
    MailService,
    'sendEmailConfirmation' | 'sendPasswordRecovery'
  >;
}

export function getSetCookieHeaders(response: Response): string[] {
  const headers = response.headers['set-cookie'];

  if (!headers) {
    return [];
  }

  return Array.isArray(headers) ? headers : [headers];
}

export function getRefreshCookieHeader(response: Response): string {
  const header = getSetCookieHeaders(response).find((cookie) =>
    cookie.startsWith(`${REFRESH_COOKIE_NAME}=`),
  );

  if (!header) {
    throw new Error('Refresh token cookie was not set');
  }

  return header;
}

export function getRefreshCookie(response: Response): string {
  return getRefreshCookieHeader(response).split(';', 1)[0];
}

export function getAccessToken(response: Response): string {
  const body: unknown = response.body;

  if (
    !body ||
    typeof body !== 'object' ||
    !('accessToken' in body) ||
    typeof body.accessToken !== 'string'
  ) {
    throw new Error('Access token was not returned');
  }

  return body.accessToken;
}

export function getCookieExpirationHeader(response: Response): string {
  const header = getSetCookieHeaders(response).find((cookie) =>
    cookie.startsWith(`${REFRESH_COOKIE_NAME}=`),
  );

  if (!header) {
    throw new Error('Refresh cookie clearing header was not returned');
  }

  return header;
}
