export type AccessTokenPayload = { userId: string; userName: string };

// jti обязателен: iat считается в секундах, и два refresh за одну секунду
// без jti получились бы идентичными, а ротация и защита от повтора сломались бы
export type RefreshTokenPayload = {
  userId: string;
  deviceId: string;
  jti: string;
};

export type SignedRefreshToken = {
  token: string;
  issuedAt: Date; // из iat: становится Session.lastActive
  expiresAt: Date;
};

export abstract class TokensService {
  abstract signAccess(payload: AccessTokenPayload): Promise<string>;
  abstract signRefresh(
    payload: Omit<RefreshTokenPayload, 'jti'>,
  ): Promise<SignedRefreshToken>;
  // Подпись и срок; любая ошибка = DomainException Unauthorized
  abstract verifyRefresh(token: string): Promise<RefreshTokenPayload>;
}
