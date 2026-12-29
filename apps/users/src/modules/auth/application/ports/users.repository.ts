import type {
  CodeData,
  EmailConfirmationRecord,
  PasswordRecoveryRecord,
  UserRecord,
} from '../../domain/auth.types';
import type { NewUserData } from '../factories/users.factory';

export type NewUserWithCode = Pick<NewUserData, 'user' | 'confirmation'>;

export abstract class UsersRepository {
  abstract findById(id: string): Promise<UserRecord | null>;
  abstract findByEmail(email: string): Promise<UserRecord | null>;

  // Проверка уникальности при регистрации: совпадение по email ИЛИ userName
  abstract findByEmailOrUserName(
    email: string,
    userName: string,
  ): Promise<UserRecord[]>;

  // User + EmailConfirmation в одной транзакции
  abstract createWithConfirmation(data: NewUserWithCode): Promise<void>;

  // Повторная регистрация неподтверждённого пользователя (по ТЗ перезаписываем)
  abstract replaceUnconfirmed(
    userIds: string[],
    data: NewUserWithCode,
  ): Promise<void>;

  // upsert: повторная отправка заменяет прежний код
  abstract saveEmailConfirmation(userId: string, code: CodeData): Promise<void>;
  abstract findEmailConfirmationByCodeHash(
    codeHash: string,
  ): Promise<EmailConfirmationRecord | null>;
  // isEmailConfirmed = true + удалить EmailConfirmation (одна транзакция)
  abstract confirmEmail(userId: string): Promise<void>;

  // upsert, usedAt сбрасывается в null
  abstract savePasswordRecovery(userId: string, code: CodeData): Promise<void>;
  abstract findPasswordRecoveryByCodeHash(
    codeHash: string,
  ): Promise<PasswordRecoveryRecord | null>;

  // ОДНА транзакция: новый хэш + usedAt = now + удаление ВСЕХ сессий.
  // Метод затрагивает таблицу Session: иначе при сбое между шагами пароль
  // сменится, а старые сессии останутся живыми
  abstract changePasswordAndTerminateSessions(
    userId: string,
    passwordHash: string,
  ): Promise<void>;
}
