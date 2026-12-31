import { Module } from '@nestjs/common';

import { DatabaseModule } from '@app/database';

import { SharedModule } from '../../../shared/shared.module';
import { MailModule } from '../mail/mail.module';
import { SessionsModule } from '../sessions/sessions.module';
import { AuthController } from './api/auth.controller';
import { UsersFactory } from './application/factories/users.factory';
import { UsersQueryRepository } from './application/ports/users.query-repository';
import { UsersRepository } from './application/ports/users.repository';
import { CheckRecoveryCodeQueryHandler } from './application/queries/check-recovery-code.query';
import { GetMeQueryHandler } from './application/queries/get-me.query';
import { ValidateCredentialsQueryHandler } from './application/queries/validate-credentials.query';
import { ChangePasswordUseCase } from './application/usecases/change-password.usecase';
import { ConfirmEmailUseCase } from './application/usecases/confirm-email.usecase';
import { LoginUserUseCase } from './application/usecases/login-user.usecase';
import { LogoutUseCase } from './application/usecases/logout.usecase';
import { PasswordRecoveryUseCase } from './application/usecases/password-recovery.usecase';
import { RefreshTokensUseCase } from './application/usecases/refresh-tokens.usecase';
import { RegisterUserUseCase } from './application/usecases/register-user.usecase';
import { ResendEmailConfirmationUseCase } from './application/usecases/resend-email-confirmation.usecase';
import { RecaptchaGuard } from './guards/recaptcha.guard';
import { PrismaUsersQueryRepository } from './infrastructure/prisma-users.query-repository';
import { PrismaUsersRepository } from './infrastructure/prisma-users.repository';

const handlers = [
  RegisterUserUseCase,
  ConfirmEmailUseCase,
  ResendEmailConfirmationUseCase,
  LoginUserUseCase,
  RefreshTokensUseCase,
  LogoutUseCase,
  PasswordRecoveryUseCase,
  ChangePasswordUseCase,
  GetMeQueryHandler,
  CheckRecoveryCodeQueryHandler,
  ValidateCredentialsQueryHandler,
];

@Module({
  imports: [DatabaseModule, SharedModule, MailModule, SessionsModule],
  controllers: [AuthController],
  providers: [
    ...handlers,
    RecaptchaGuard,
    UsersFactory,
    { provide: UsersRepository, useClass: PrismaUsersRepository },
    { provide: UsersQueryRepository, useClass: PrismaUsersQueryRepository },
  ],
})
export class AuthModule {}
