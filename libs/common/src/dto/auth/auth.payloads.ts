import type { LoginDto } from './input/login.dto';

export type AuthenticatedUser = {
  userId: string;
  deviceId?: string;
};

export type ClientInfo = {
  ip: string;
  userAgent: string;
};

export type LoginPayload = {
  dto: LoginDto;
  client: ClientInfo;
};

export type RefreshTokensPayload = {
  refreshToken: string;
  client: ClientInfo;
};

export type TerminateSessionPayload = {
  deviceId: string;
  refreshToken: string;
};

// Результат команд login / refresh внутри users -> gateway
export type TokensPair = {
  accessToken: string;
  refreshToken: string;
};

export type RefreshJwtValidateResult = {
  user: AuthenticatedUser;
  payload: AuthenticatedUser;
};
