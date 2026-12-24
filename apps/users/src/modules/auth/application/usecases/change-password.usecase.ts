import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { UsersRepository } from '../ports/users.repository';

export class ChangePasswordCommand {
  constructor(
    public readonly newPassword: string,
    public readonly recoveryCode: string,
  ) {}
}

@CommandHandler(ChangePasswordCommand)
export class ChangePasswordUseCase implements ICommandHandler<
  ChangePasswordCommand,
  void
> {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
  ) {}

  async execute({
    newPassword,
    recoveryCode,
  }: ChangePasswordCommand): Promise<void> {
    const record = await this.usersRepository.findPasswordRecoveryByCodeHash(
      this.cryptoService.sha256(recoveryCode),
    );

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      throw authErrors.recoveryCodeInvalid();
    }

    const passwordHash =
      await this.cryptoService.createPasswordHash(newPassword);

    // Новый пароль + usedAt + выход со всех устройств: одной транзакцией
    await this.usersRepository.changePasswordAndTerminateSessions(
      record.userId,
      passwordHash,
    );
  }
}
