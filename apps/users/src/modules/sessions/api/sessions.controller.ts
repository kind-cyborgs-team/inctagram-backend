import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';

import type { TerminateSessionPayload } from '@app/common/dto/auth/auth.payloads';
import type { SessionsViewDto } from '@app/common/dto/auth/output/sessions-view.dto';
import { SESSIONS_PATTERNS } from '@app/common/messaging/sessions.patterns';

import {
  COMMAND_SUCCESS,
  CommandResult,
} from '../../../../shared/command-result';
import { GetUserSessionsQuery } from '../application/queries/get-user-sessions.query';
import { TerminateOtherSessionsCommand } from '../application/usecases/terminate-other-sessions.usecase';
import { TerminateSessionCommand } from '../application/usecases/terminate-session.usecase';

@Controller()
export class SessionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern(SESSIONS_PATTERNS.GET_ALL)
  async getAll(@Payload() refreshToken: string): Promise<SessionsViewDto> {
    return await this.queryBus.execute(new GetUserSessionsQuery(refreshToken));
  }

  @MessagePattern(SESSIONS_PATTERNS.TERMINATE_OTHERS)
  async terminateOthers(
    @Payload() refreshToken: string,
  ): Promise<CommandResult> {
    await this.commandBus.execute(
      new TerminateOtherSessionsCommand(refreshToken),
    );
    return COMMAND_SUCCESS;
  }

  @MessagePattern(SESSIONS_PATTERNS.TERMINATE_ONE)
  async terminateOne(
    @Payload() payload: TerminateSessionPayload,
  ): Promise<CommandResult> {
    await this.commandBus.execute(
      new TerminateSessionCommand(payload.deviceId, payload.refreshToken),
    );
    return COMMAND_SUCCESS;
    return COMMAND_SUCCESS;
  }
}
