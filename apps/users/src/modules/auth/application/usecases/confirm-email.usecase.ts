import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { UsersRepository } from '../ports/users.repository';

export class ConfirmEmailCommand {
  constructor(public readonly code: string) {}
}

@CommandHandler(ConfirmEmailCommand)
export class ConfirmEmailUseCase implements ICommandHandler<
  ConfirmEmailCommand,
  void
> {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
  ) {}

  async execute({ code }: ConfirmEmailCommand): Promise<void> {
    const record = await this.usersRepository.findEmailConfirmationByCodeHash(
      this.cryptoService.sha256(code),
    );

    if (!record) {
      throw authErrors.confirmationCodeInvalid();
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw authErrors.confirmationCodeExpired();
    }

    await this.usersRepository.confirmEmail(record.userId);
  }
}
