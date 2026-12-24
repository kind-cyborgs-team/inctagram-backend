import { Injectable } from '@nestjs/common';

import type { MeViewDto } from '@app/common/dto/auth/output/me-view.dto';
import type { RecoveryCodeViewDto } from '@app/common/dto/auth/output/recovery-code-view.dto';
import { DatabaseService } from '@app/database';

import { UsersQueryRepository } from '../application/ports/users.query-repository';

@Injectable()
export class PrismaUsersQueryRepository extends UsersQueryRepository {
  constructor(private readonly db: DatabaseService) {
    super();
  }

  async getMe(userId: string): Promise<MeViewDto | null> {
    const user = await this.db.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { id: true, userName: true, email: true, isBlocked: true },
    });

    return user
      ? {
          userId: user.id,
          userName: user.userName,
          email: user.email,
          isBlocked: user.isBlocked,
        }
      : null;
  }

  async findRecoveryEmailByCodeHash(
    codeHash: string,
  ): Promise<RecoveryCodeViewDto | null> {
    const record = await this.db.passwordRecovery.findFirst({
      where: { codeHash, usedAt: null, expiresAt: { gt: new Date() } },
      select: { user: { select: { email: true } } },
    });

    return record ? { email: record.user.email } : null;
  }
}
