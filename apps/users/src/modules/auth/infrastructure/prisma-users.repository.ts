import { Injectable } from '@nestjs/common';

import { DatabaseService, getPrismaErrorCode } from '@app/database';

import { authErrors } from '../../../../shared/auth.errors';
import {
  NewUserWithCode,
  UsersRepository,
} from '../application/ports/users.repository';
import type {
  CodeData,
  EmailConfirmationRecord,
  PasswordRecoveryRecord,
  UserRecord,
} from '../domain/auth.types';

@Injectable()
export class PrismaUsersRepository extends UsersRepository {
  constructor(private readonly db: DatabaseService) {
    super();
  }

  // findById/findByEmail не возвращают удалённых (soft delete)
  findById(id: string): Promise<UserRecord | null> {
    return this.db.user.findFirst({ where: { id, deletedAt: null } });
  }

  findByEmail(email: string): Promise<UserRecord | null> {
    return this.db.user.findFirst({ where: { email, deletedAt: null } });
  }

  // Здесь удалённые нужны: их email/userName остаются занятыми
  findByEmailOrUserName(
    email: string,
    userName: string,
  ): Promise<UserRecord[]> {
    return this.db.user.findMany({
      where: { OR: [{ email }, { userName }] },
    });
  }

  async createWithConfirmation(data: NewUserWithCode): Promise<void> {
    try {
      await this.createUserQuery(data);
    } catch (error) {
      await this.rethrowIfDuplicate(error, data.user);
    }
  }

  async replaceUnconfirmed(
    userIds: string[],
    data: NewUserWithCode,
  ): Promise<void> {
    try {
      // Одна транзакция; гвард isEmailConfirmed: false не даст удалить живой аккаунт.
      // EmailConfirmation удаляется каскадом
      await this.db.$transaction([
        this.db.user.deleteMany({
          where: { id: { in: userIds }, isEmailConfirmed: false },
        }),
        this.createUserQuery(data),
      ]);
    } catch (error) {
      await this.rethrowIfDuplicate(error, data.user);
    }
  }

  async saveEmailConfirmation(userId: string, code: CodeData): Promise<void> {
    await this.db.emailConfirmation.upsert({
      where: { userId },
      create: { userId, ...code },
      update: { ...code },
    });
  }

  findEmailConfirmationByCodeHash(
    codeHash: string,
  ): Promise<EmailConfirmationRecord | null> {
    return this.db.emailConfirmation.findUnique({ where: { codeHash } });
  }

  async confirmEmail(userId: string): Promise<void> {
    await this.db.$transaction([
      this.db.user.update({
        where: { id: userId },
        data: { isEmailConfirmed: true },
      }),
      this.db.emailConfirmation.deleteMany({ where: { userId } }),
    ]);
  }

  async savePasswordRecovery(userId: string, code: CodeData): Promise<void> {
    await this.db.passwordRecovery.upsert({
      where: { userId },
      create: { userId, ...code },
      update: { ...code, usedAt: null },
    });
  }

  findPasswordRecoveryByCodeHash(
    codeHash: string,
  ): Promise<PasswordRecoveryRecord | null> {
    return this.db.passwordRecovery.findUnique({ where: { codeHash } });
  }

  async changePasswordAndTerminateSessions(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    await this.db.$transaction([
      this.db.user.update({ where: { id: userId }, data: { passwordHash } }),
      this.db.passwordRecovery.updateMany({
        where: { userId },
        data: { usedAt: new Date() },
      }),
      this.db.session.deleteMany({ where: { userId } }),
    ]);
  }

  private createUserQuery(data: NewUserWithCode) {
    return this.db.user.create({
      data: { ...data.user, emailConfirmation: { create: data.confirmation } },
    });
  }

  // Гонка двух регистраций с одним email: ловим уникальность и отдаём 400 с полем
  private async rethrowIfDuplicate(
    error: unknown,
    user: { email: string; userName: string },
  ): Promise<never> {
    if (getPrismaErrorCode(error) === 'P2002') {
      const found = await this.findByEmailOrUserName(user.email, user.userName);

      throw authErrors.alreadyRegistered({
        email: found.some((u) => u.email === user.email),
        userName: found.some((u) => u.userName === user.userName),
      });
    }

    throw error;
  }
}
