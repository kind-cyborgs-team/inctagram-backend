import type { MeViewDto } from '@app/common/dto/auth/output/me-view.dto';
import type { RecoveryCodeViewDto } from '@app/common/dto/auth/output/recovery-code-view.dto';

export abstract class UsersQueryRepository {
  abstract getMe(userId: string): Promise<MeViewDto | null>;

  // email, если код существует, не истёк и не использован; иначе null
  abstract findRecoveryEmailByCodeHash(
    codeHash: string,
  ): Promise<RecoveryCodeViewDto | null>;
}
