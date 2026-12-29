import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ThrottlerGuard } from '@nestjs/throttler';

import { firstValueFrom } from 'rxjs';

import type { TerminateSessionPayload } from '@app/common/dto/auth/auth.payloads';
import type { SessionsViewDto } from '@app/common/dto/auth/output/sessions-view.dto';
import { handleRpcError } from '@app/common/exceptions';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';
import { SESSIONS_PATTERNS } from '@app/common/messaging/sessions.patterns';

import { RefreshTokenGuard } from '../auth/guards/refresh-token.guard';
import { RefreshToken } from '../common/decorators/refresh-token.decorator';
import { SessionsSwaggerDecorators } from './sessions.swagger.decorators';

@Controller('sessions')
@UseGuards(ThrottlerGuard, RefreshTokenGuard)
@SessionsSwaggerDecorators.apiTags()
export class SessionsController {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly usersClient: ClientProxy,
  ) {}

  @Get()
  @SessionsSwaggerDecorators.getAll()
  getAll(@RefreshToken() refreshToken: string): Promise<SessionsViewDto> {
    return this.send<SessionsViewDto>(SESSIONS_PATTERNS.GET_ALL, refreshToken);
  }

  // ВАЖНО: маршрут 'terminate-all' объявлен ДО ':deviceId',
  // иначе Nest примет "terminate-all" за deviceId
  @Delete('terminate-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @SessionsSwaggerDecorators.terminateOthers()
  async terminateOthers(@RefreshToken() refreshToken: string): Promise<void> {
    await this.send(SESSIONS_PATTERNS.TERMINATE_OTHERS, refreshToken);
  }

  @Delete(':deviceId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @SessionsSwaggerDecorators.terminateOne()
  async terminateOne(
    @Param('deviceId', ParseUUIDPipe) deviceId: string,
    @RefreshToken() refreshToken: string,
  ): Promise<void> {
    const payload: TerminateSessionPayload = { deviceId, refreshToken };
    await this.send(SESSIONS_PATTERNS.TERMINATE_ONE, payload);
  }

  private send<T = void>(pattern: string, payload: unknown): Promise<T> {
    return firstValueFrom(
      this.usersClient.send<T>(pattern, payload).pipe(handleRpcError()),
    );
  }
}
