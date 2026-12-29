import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { EMAIL_CONFIRMATION_TTL_MS } from '../../../../../shared/auth.constants';
import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { logOnError } from '../../../../../shared/log-on-error';
import { MailService } from '../../../mail/mail.service';
import { UsersRepository } from '../ports/users.repository';

export class ResendEmailConfirmationCommand {
  constructor(public readonly email: string) {}
}

@CommandHandler(ResendEmailConfirmationCommand)
export class ResendEmailConfirmationUseCase implements ICommandHandler<
  ResendEmailConfirmationCommand,
  void
> {
  private readonly logger = new Logger(ResendEmailConfirmationUseCase.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
    private readonly mailService: MailService,
  ) {}

  async execute({ email }: ResendEmailConfirmationCommand): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      throw authErrors.userNotFound();
    }
    if (user.isEmailConfirmed) {
      throw authErrors.emailAlreadyConfirmed();
    }

    const { code, codeHash, expiresAt } = this.cryptoService.generateCode(
      EMAIL_CONFIRMATION_TTL_MS,
    );
    await this.usersRepository.saveEmailConfirmation(user.id, {
      codeHash,
      expiresAt,
    });

    this.mailService
      .sendEmailConfirmation(user.email, code)
      .catch(logOnError(this.logger, 'Send confirmation email'));
  }
}
