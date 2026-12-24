import type { CookieOptions, Response } from 'express';

import {
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_MS,
} from '@app/common/constants/auth.constants';

const baseOptions = (secure: boolean): CookieOptions => ({
  httpOnly: true,
  secure,
  sameSite: 'strict',
  path: '/',
});

export function setRefreshCookie(
  res: Response,
  token: string,
  secure: boolean,
): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    ...baseOptions(secure),
    maxAge: REFRESH_TOKEN_TTL_MS,
  });
}

export function clearRefreshCookie(res: Response, secure: boolean): void {
  // атрибуты должны совпадать с теми, с которыми cookie ставили
  res.clearCookie(REFRESH_COOKIE_NAME, baseOptions(secure));
}
