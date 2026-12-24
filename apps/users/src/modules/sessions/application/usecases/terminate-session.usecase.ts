import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { authErrors } from '../../../../../shared/auth.errors';
import { RefreshSessionValidator } from '../ports/refresh-session-validator';
import { SessionsRepository } from '../ports/sessions.repository';

export class TerminateSessionCommand {
  constructor(
    public readonly deviceId: string,
    public readonly refreshToken: string,
  ) {}
}

@CommandHandler(TerminateSessionCommand)
export class TerminateSessionUseCase implements ICommandHandler<
  TerminateSessionCommand,
  void
> {
  constructor(
    private readonly validator: RefreshSessionValidator,
    private readonly sessionsRepository: SessionsRepository,
  ) {}

  async execute({
    deviceId,
    refreshToken,
  }: TerminateSessionCommand): Promise<void> {
    const { session } = await this.validator.validate(refreshToken);

    const target = await this.sessionsRepository.findById(deviceId);
    if (!target) {
      throw authErrors.sessionNotFound();
    }
    if (target.userId !== session.userId) {
      throw authErrors.sessionForbidden();
    }

    await this.sessionsRepository.deleteById(target.id);
  }
}
