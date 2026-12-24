import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { PASSWORD_RECOVERY_TTL_MS } from '../../../../../shared/auth.constants';
import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { logOnError } from '../../../../../shared/log-on-error';
import { MailService } from '../../../mail/mail.service';
import { UsersRepository } from '../ports/users.repository';

// Обрабатывает и первую отправку, и повторную (resending)
export class PasswordRecoveryCommand {
  constructor(public readonly email: string) {}
}

@CommandHandler(PasswordRecoveryCommand)
export class PasswordRecoveryUseCase implements ICommandHandler<
  PasswordRecoveryCommand,
  void
> {
  private readonly logger = new Logger(PasswordRecoveryUseCase.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
    private readonly mailService: MailService,
  ) {}

  async execute({ email }: PasswordRecoveryCommand): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);

    // По ТЗ сообщаем, что пользователя нет (минус: раскрывает зарегистрированные email, см. вопрос 1)
    if (!user) {
      throw authErrors.userNotFound();
    }
    if (!user.isEmailConfirmed) {
      throw authErrors.emailNotConfirmed();
    }

    const { code, codeHash, expiresAt } = this.cryptoService.generateCode(
      PASSWORD_RECOVERY_TTL_MS,
    );
    await this.usersRepository.savePasswordRecovery(user.id, {
      codeHash,
      expiresAt,
    });

    this.mailService
      .sendPasswordRecovery(user.email, code)
      .catch(logOnError(this.logger, 'Send password recovery email'));
  }
}
