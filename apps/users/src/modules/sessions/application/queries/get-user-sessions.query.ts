import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import type { SessionsViewDto } from '@app/common/dto/auth/output/sessions-view.dto';

import { RefreshSessionValidator } from '../ports/refresh-session-validator';
import { SessionsQueryRepository } from '../ports/sessions.query-repository';

export class GetUserSessionsQuery {
  constructor(public readonly refreshToken: string) {}
}

@QueryHandler(GetUserSessionsQuery)
export class GetUserSessionsQueryHandler implements IQueryHandler<
  GetUserSessionsQuery,
  SessionsViewDto
> {
  constructor(
    private readonly validator: RefreshSessionValidator,
    private readonly sessionsQueryRepository: SessionsQueryRepository,
  ) {}

  async execute({
    refreshToken,
  }: GetUserSessionsQuery): Promise<SessionsViewDto> {
    const { session } = await this.validator.validate(refreshToken);

    return this.sessionsQueryRepository.getUserSessions(
      session.userId,
      session.id,
    );
  }
}
