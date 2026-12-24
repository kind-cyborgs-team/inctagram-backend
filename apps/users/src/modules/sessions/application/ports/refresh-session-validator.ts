import type { SessionRecord } from '../../domain/session.types';
import type { RefreshTokenPayload } from './tokens.service';

export type ValidatedRefresh = {
  payload: RefreshTokenPayload;
  session: SessionRecord;
  tokenHash: string; // sha256 пришедшего токена, нужен для rotate
};

// Общий шаг для refresh, logout, GET /sessions и terminate*:
// подпись/срок -> сессия существует -> хэш токена совпал с Session.refreshTokenHash.
// Любая неудача = 401. Хэш не совпал: токен уже использовали, сессию
// удаляем (возможна кража), затем 401
export abstract class RefreshSessionValidator {
  abstract validate(refreshToken: string): Promise<ValidatedRefresh>;
}
