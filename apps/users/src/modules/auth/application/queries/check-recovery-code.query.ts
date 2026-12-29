import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import type { RecoveryCodeViewDto } from '@app/common/dto/auth/output/recovery-code-view.dto';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { UsersQueryRepository } from '../ports/users.query-repository';

export class CheckRecoveryCodeQuery {
  constructor(public readonly recoveryCode: string) {}
}

@QueryHandler(CheckRecoveryCodeQuery)
export class CheckRecoveryCodeQueryHandler implements IQueryHandler<
  CheckRecoveryCodeQuery,
  RecoveryCodeViewDto
> {
  constructor(
    private readonly usersQueryRepository: UsersQueryRepository,
    private readonly cryptoService: CryptoService,
  ) {}

  async execute({
    recoveryCode,
  }: CheckRecoveryCodeQuery): Promise<RecoveryCodeViewDto> {
    const view = await this.usersQueryRepository.findRecoveryEmailByCodeHash(
      this.cryptoService.sha256(recoveryCode),
    );

    if (!view) {
      throw authErrors.recoveryCodeInvalid();
    }

    return view;
  }
}
