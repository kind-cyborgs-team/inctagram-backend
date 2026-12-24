import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { DatabaseModule } from '@app/database';

import { SharedModule } from '../../../shared/shared.module';
import { SessionsController } from './api/sessions.controller';
import { SessionsFactory } from './application/factories/sessions.factory';
import { RefreshSessionValidator } from './application/ports/refresh-session-validator';
import { SessionsQueryRepository } from './application/ports/sessions.query-repository';
import { SessionsRepository } from './application/ports/sessions.repository';
import { TokensService } from './application/ports/tokens.service';
import { GetUserSessionsQueryHandler } from './application/queries/get-user-sessions.query';
import { JwtTokensService } from './application/services/jwt-tokens.service';
import { RefreshSessionValidatorService } from './application/services/refresh-session-validator.service';
import { TerminateOtherSessionsUseCase } from './application/usecases/terminate-other-sessions.usecase';
import { TerminateSessionUseCase } from './application/usecases/terminate-session.usecase';
import { PrismaSessionsQueryRepository } from './infrastructure/prisma-sessions.query-repository';
import { PrismaSessionsRepository } from './infrastructure/prisma-sessions.repository';

@Module({
  imports: [DatabaseModule, SharedModule, JwtModule.register({})],
  controllers: [SessionsController],
  providers: [
    GetUserSessionsQueryHandler,
    TerminateOtherSessionsUseCase,
    TerminateSessionUseCase,
    SessionsFactory,
    { provide: TokensService, useClass: JwtTokensService },
    { provide: SessionsRepository, useClass: PrismaSessionsRepository },
    {
      provide: SessionsQueryRepository,
      useClass: PrismaSessionsQueryRepository,
    },
    {
      provide: RefreshSessionValidator,
      useClass: RefreshSessionValidatorService,
    },
  ],
  // Это нужно модулю auth (вход, refresh, выход)
  exports: [
    SessionsFactory,
    TokensService,
    SessionsRepository,
    RefreshSessionValidator,
  ],
})
export class SessionsModule {}
