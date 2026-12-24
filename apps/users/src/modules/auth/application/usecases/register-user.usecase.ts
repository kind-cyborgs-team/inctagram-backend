import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import type { RegistrationDto } from '@app/common/dto/auth/input/registration.dto';

import { authErrors } from '../../../../../shared/auth.errors';
import { logOnError } from '../../../../../shared/log-on-error';
import { MailService } from '../../../mail/mail.service';
import { UsersFactory } from '../factories/users.factory';
import { UsersRepository } from '../ports/users.repository';

export class RegisterUserCommand {
  constructor(public readonly dto: RegistrationDto) {}
}

@CommandHandler(RegisterUserCommand)
export class RegisterUserUseCase implements ICommandHandler<
  RegisterUserCommand,
  void
> {
  private readonly logger = new Logger(RegisterUserUseCase.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly usersFactory: UsersFactory,
    private readonly mailService: MailService,
  ) {}

  async execute({ dto }: RegisterUserCommand): Promise<void> {
    const existing = await this.usersRepository.findByEmailOrUserName(
      dto.email,
      dto.userName,
    );

    // Занято: подтверждённые и удалённые (их email/userName остаются уникальными)
    const taken = existing.filter((u) => u.isEmailConfirmed || u.deletedAt);
    if (taken.length > 0) {
      throw authErrors.alreadyRegistered({
        email: taken.some((u) => u.email === dto.email),
        userName: taken.some((u) => u.userName === dto.userName),
      });
    }

    // Остальные совпадения неподтверждённые: перезаписываем (по ТЗ)
    const data = await this.usersFactory.createForRegistration(dto);

    if (existing.length > 0) {
      await this.usersRepository.replaceUnconfirmed(
        existing.map((u) => u.id),
        data,
      );
    } else {
      await this.usersRepository.createWithConfirmation(data);
    }

    // Письмо после сохранения и без ожидания
    this.mailService
      .sendEmailConfirmation(dto.email, data.confirmationCode)
      .catch(logOnError(this.logger, 'Send confirmation email'));
  }
}
