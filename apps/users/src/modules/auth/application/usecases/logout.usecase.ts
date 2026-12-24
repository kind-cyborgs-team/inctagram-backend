import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { RefreshSessionValidator } from '../../../sessions/application/ports/refresh-session-validator';
import { SessionsRepository } from '../../../sessions/application/ports/sessions.repository';

export class LogoutCommand {
  constructor(public readonly refreshToken: string) {}
}

@CommandHandler(LogoutCommand)
export class LogoutUseCase implements ICommandHandler<LogoutCommand, void> {
  constructor(
    private readonly validator: RefreshSessionValidator,
    private readonly sessionsRepository: SessionsRepository,
  ) {}

  async execute({ refreshToken }: LogoutCommand): Promise<void> {
    const { session } = await this.validator.validate(refreshToken);
    await this.sessionsRepository.deleteById(session.id);
  }
}
