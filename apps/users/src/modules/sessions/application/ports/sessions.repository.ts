import type {
  NewSessionData,
  SessionRecord,
  SessionRotation,
} from '../../domain/session.types';

export abstract class SessionsRepository {
  abstract create(data: NewSessionData): Promise<void>;
  abstract findById(id: string): Promise<SessionRecord | null>;

  // Атомарный compare-and-swap: обновляет, только если в БД ещё лежит
  // oldRefreshTokenHash. false = токен уже использован (параллельный или
  // повторный refresh), иначе два запроса с одним токеном оба бы прошли
  abstract rotate(
    id: string,
    oldRefreshTokenHash: string,
    data: SessionRotation,
  ): Promise<boolean>;

  abstract deleteById(id: string): Promise<void>;
  // Все сессии пользователя, кроме currentId
  abstract deleteOthers(userId: string, currentId: string): Promise<void>;
}
