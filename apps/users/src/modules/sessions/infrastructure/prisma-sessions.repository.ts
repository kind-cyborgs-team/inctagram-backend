import { Injectable } from '@nestjs/common';

import { DatabaseService } from '@app/database';

import { SessionsRepository } from '../application/ports/sessions.repository';
import type {
  NewSessionData,
  SessionRecord,
  SessionRotation,
} from '../domain/session.types';

@Injectable()
export class PrismaSessionsRepository extends SessionsRepository {
  constructor(private readonly db: DatabaseService) {
    super();
  }

  async create(data: NewSessionData): Promise<void> {
    await this.db.session.create({ data });
  }

  findById(id: string): Promise<SessionRecord | null> {
    return this.db.session.findUnique({ where: { id } });
  }

  // Условие refreshTokenHash в where делает обновление атомарным:
  // из двух параллельных запросов с одним токеном пройдёт только один
  async rotate(
    id: string,
    oldRefreshTokenHash: string,
    data: SessionRotation,
  ): Promise<boolean> {
    const { count } = await this.db.session.updateMany({
      where: { id, refreshTokenHash: oldRefreshTokenHash },
      data,
    });

    return count === 1;
  }

  async deleteById(id: string): Promise<void> {
    await this.db.session.deleteMany({ where: { id } });
  }

  async deleteOthers(userId: string, currentId: string): Promise<void> {
    await this.db.session.deleteMany({
      where: { userId, id: { not: currentId } },
    });
  }
}
