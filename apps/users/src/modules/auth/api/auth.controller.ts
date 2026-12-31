import { Controller, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';

import type {
  LoginPayload,
  RefreshTokensPayload,
  TokensPair,
} from '@app/common/dto/auth/auth.payloads';
import { CheckRecoveryCodeDto } from '@app/common/dto/auth/input/check-recovery-code.dto';
import { LoginDto } from '@app/common/dto/auth/input/login.dto';
import { NewPasswordDto } from '@app/common/dto/auth/input/new-password.dto';
import { PasswordRecoveryResendingDto } from '@app/common/dto/auth/input/password-recovery-resending.dto';
import { PasswordRecoveryDto } from '@app/common/dto/auth/input/password-recovery.dto';
import { RegistrationConfirmationDto } from '@app/common/dto/auth/input/registration-confirmation.dto';
import { RegistrationEmailResendingDto } from '@app/common/dto/auth/input/registration-email-resending.dto';
import { RegistrationDto } from '@app/common/dto/auth/input/registration.dto';
import type { MeViewDto } from '@app/common/dto/auth/output/me-view.dto';
import type { RecoveryCodeViewDto } from '@app/common/dto/auth/output/recovery-code-view.dto';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';

import {
  COMMAND_SUCCESS,
  CommandResult,
} from '../../../../shared/command-result';
import { CheckRecoveryCodeQuery } from '../application/queries/check-recovery-code.query';
import { GetMeQuery } from '../application/queries/get-me.query';
import { ValidateCredentialsQuery } from '../application/queries/validate-credentials.query';
import { ChangePasswordCommand } from '../application/usecases/change-password.usecase';
import { ConfirmEmailCommand } from '../application/usecases/confirm-email.usecase';
import { LoginUserCommand } from '../application/usecases/login-user.usecase';
import { LogoutCommand } from '../application/usecases/logout.usecase';
import { PasswordRecoveryCommand } from '../application/usecases/password-recovery.usecase';
import { RefreshTokensCommand } from '../application/usecases/refresh-tokens.usecase';
import { RegisterUserCommand } from '../application/usecases/register-user.usecase';
import { ResendEmailConfirmationCommand } from '../application/usecases/resend-email-confirmation.usecase';
import { RecaptchaGuard } from '../guards/recaptcha.guard';

@Controller()
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern(AUTH_PATTERNS.REGISTRATION)
  async registration(@Payload() dto: RegistrationDto): Promise<CommandResult> {
    await this.commandBus.execute(new RegisterUserCommand(dto));
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.REGISTRATION_CONFIRMATION)
  async confirmEmail(
    @Payload() dto: RegistrationConfirmationDto,
  ): Promise<CommandResult> {
    await this.commandBus.execute(
      new ConfirmEmailCommand(dto.confirmationCode),
    );
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.REGISTRATION_EMAIL_RESENDING)
  async resendEmail(
    @Payload() dto: RegistrationEmailResendingDto,
  ): Promise<CommandResult> {
    await this.commandBus.execute(
      new ResendEmailConfirmationCommand(dto.email),
    );
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.LOGIN)
  async login(@Payload() payload: LoginPayload): Promise<TokensPair> {
    return this.commandBus.execute(
      new LoginUserCommand(payload.userId, payload.client),
    );
  }

  @MessagePattern(AUTH_PATTERNS.REFRESH_TOKENS)
  async refreshTokens(
    @Payload() payload: RefreshTokensPayload,
  ): Promise<TokensPair> {
    return this.commandBus.execute(
      new RefreshTokensCommand(payload.refreshToken, payload.client),
    );
  }

  @MessagePattern(AUTH_PATTERNS.LOGOUT)
  async logout(@Payload() refreshToken: string): Promise<CommandResult> {
    await this.commandBus.execute(new LogoutCommand(refreshToken));
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.ME)
  async me(@Payload() userId: string): Promise<MeViewDto> {
    return this.queryBus.execute(new GetMeQuery(userId));
  }

  @MessagePattern(AUTH_PATTERNS.PASSWORD_RECOVERY)
  @UseGuards(RecaptchaGuard)
  async passwordRecovery(
    @Payload() dto: PasswordRecoveryDto,
  ): Promise<CommandResult> {
    await this.commandBus.execute(new PasswordRecoveryCommand(dto.email));
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.PASSWORD_RECOVERY_RESENDING)
  async resendPasswordRecovery(
    @Payload() dto: PasswordRecoveryResendingDto,
  ): Promise<CommandResult> {
    await this.commandBus.execute(new PasswordRecoveryCommand(dto.email));
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.CHECK_RECOVERY_CODE)
  async checkRecoveryCode(
    @Payload() dto: CheckRecoveryCodeDto,
  ): Promise<RecoveryCodeViewDto> {
    return this.queryBus.execute(new CheckRecoveryCodeQuery(dto.recoveryCode));
  }

  @MessagePattern(AUTH_PATTERNS.NEW_PASSWORD)
  async newPassword(@Payload() dto: NewPasswordDto): Promise<CommandResult> {
    await this.commandBus.execute(
      new ChangePasswordCommand(dto.newPassword, dto.recoveryCode),
    );
    return COMMAND_SUCCESS;
  }

  @MessagePattern(AUTH_PATTERNS.VALIDATE_CREDENTIALS)
  async validateCredentials(
    @Payload() dto: LoginDto,
  ): Promise<{ userId: string }> {
    return this.queryBus.execute(new ValidateCredentialsQuery(dto));
  }
}
