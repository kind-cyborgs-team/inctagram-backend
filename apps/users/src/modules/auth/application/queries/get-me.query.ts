import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import type { MeViewDto } from '@app/common/dto/auth/output/me-view.dto';

import { authErrors } from '../../../../../shared/auth.errors';
import { UsersQueryRepository } from '../ports/users.query-repository';

export class GetMeQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(GetMeQuery)
export class GetMeQueryHandler implements IQueryHandler<GetMeQuery, MeViewDto> {
  constructor(private readonly usersQueryRepository: UsersQueryRepository) {}

  async execute({ userId }: GetMeQuery): Promise<MeViewDto> {
    const me = await this.usersQueryRepository.getMe(userId);

    // access ещё валиден, а пользователь уже удалён
    if (!me) {
      throw authErrors.unauthorized();
    }

    return me;
  }
}
