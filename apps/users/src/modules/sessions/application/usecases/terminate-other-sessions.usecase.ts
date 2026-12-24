import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { RefreshSessionValidator } from '../ports/refresh-session-validator';
import { SessionsRepository } from '../ports/sessions.repository';

export class TerminateOtherSessionsCommand {
  constructor(public readonly refreshToken: string) {}
}

@CommandHandler(TerminateOtherSessionsCommand)
export class TerminateOtherSessionsUseCase implements ICommandHandler<
  TerminateOtherSessionsCommand,
  void
> {
  constructor(
    private readonly validator: RefreshSessionValidator,
    private readonly sessionsRepository: SessionsRepository,
  ) {}

  async execute({
    refreshToken,
  }: TerminateOtherSessionsCommand): Promise<void> {
    const { session } = await this.validator.validate(refreshToken);
    await this.sessionsRepository.deleteOthers(session.userId, session.id);
  }
}
