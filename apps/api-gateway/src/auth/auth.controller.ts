import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ThrottlerGuard } from '@nestjs/throttler';

import type { Response } from 'express';
import { firstValueFrom } from 'rxjs';

import { CoreConfig } from '@app/common/core/core.config';
import type {
  ClientInfo,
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
import type { AccessTokenViewDto } from '@app/common/dto/auth/output/access-token-view.dto';
import type { MeViewDto } from '@app/common/dto/auth/output/me-view.dto';
import type { RecoveryCodeViewDto } from '@app/common/dto/auth/output/recovery-code-view.dto';
import { handleRpcError } from '@app/common/exceptions';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

import { GetClientInfo } from '../common/decorators/client-info.decorator';
import { RefreshToken } from '../common/decorators/refresh-token.decorator';
import { clearRefreshCookie, setRefreshCookie } from './auth-cookie';
import { AuthSwaggerDecorators } from './auth.swagger.decorators';
import { AccessTokenGuard, CurrentUserId } from './guards/access-token.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';

// Лимит 5 запросов / 10 сек с IP: см. ThrottlerModule в AppModule
@Controller('auth')
@UseGuards(ThrottlerGuard)
@AuthSwaggerDecorators.apiTags()
export class AuthController {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly usersClient: ClientProxy,
    private readonly config: CoreConfig,
  ) {}

  @Post('registration')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.registration()
  async registration(@Body() dto: RegistrationDto): Promise<void> {
    await this.send(AUTH_PATTERNS.REGISTRATION, dto);
  }

  @Post('registration-confirmation')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.registrationConfirmation()
  async registrationConfirmation(
    @Body() dto: RegistrationConfirmationDto,
  ): Promise<void> {
    await this.send(AUTH_PATTERNS.REGISTRATION_CONFIRMATION, dto);
  }

  @Post('registration-email-resending')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.registrationEmailResending()
  async registrationEmailResending(
    @Body() dto: RegistrationEmailResendingDto,
  ): Promise<void> {
    await this.send(AUTH_PATTERNS.REGISTRATION_EMAIL_RESENDING, dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @AuthSwaggerDecorators.login()
  async login(
    @Body() dto: LoginDto,
    @GetClientInfo() client: ClientInfo,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenViewDto> {
    const payload: LoginPayload = { dto, client };
    const tokens = await this.send<TokensPair>(AUTH_PATTERNS.LOGIN, payload);

    // refresh только в cookie, в теле только access
    setRefreshCookie(res, tokens.refreshToken, this.config.useSecureCookies);

    return { accessToken: tokens.accessToken };
  }

  @Post('refresh-tokens')
  @HttpCode(HttpStatus.OK)
  @AuthSwaggerDecorators.refreshTokens()
  @UseGuards(RefreshTokenGuard)
  async refreshTokens(
    @RefreshToken() refreshToken: string,
    @GetClientInfo() client: ClientInfo,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenViewDto> {
    const payload: RefreshTokensPayload = { refreshToken, client };
    const tokens = await this.send<TokensPair>(
      AUTH_PATTERNS.REFRESH_TOKENS,
      payload,
    );

    setRefreshCookie(res, tokens.refreshToken, this.config.useSecureCookies);

    return { accessToken: tokens.accessToken };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.logout()
  async logout(
    @RefreshToken() refreshToken: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.send(AUTH_PATTERNS.LOGOUT, refreshToken);
    clearRefreshCookie(res, this.config.useSecureCookies);
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  @AuthSwaggerDecorators.me()
  me(@CurrentUserId() userId: string): Promise<MeViewDto> {
    return this.send<MeViewDto>(AUTH_PATTERNS.ME, userId);
  }

  @Post('password-recovery')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.passwordRecovery()
  async passwordRecovery(@Body() dto: PasswordRecoveryDto): Promise<void> {
    await this.send(AUTH_PATTERNS.PASSWORD_RECOVERY, dto);
  }

  @Post('password-recovery-resending')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.passwordRecoveryResending()
  async passwordRecoveryResending(
    @Body() dto: PasswordRecoveryResendingDto,
  ): Promise<void> {
    await this.send(AUTH_PATTERNS.PASSWORD_RECOVERY_RESENDING, dto);
  }

  @Post('check-recovery-code')
  @HttpCode(HttpStatus.OK)
  @AuthSwaggerDecorators.checkRecoveryCode()
  checkRecoveryCode(
    @Body() dto: CheckRecoveryCodeDto,
  ): Promise<RecoveryCodeViewDto> {
    return this.send<RecoveryCodeViewDto>(
      AUTH_PATTERNS.CHECK_RECOVERY_CODE,
      dto,
    );
  }

  @Post('new-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthSwaggerDecorators.newPassword()
  async newPassword(@Body() dto: NewPasswordDto): Promise<void> {
    await this.send(AUTH_PATTERNS.NEW_PASSWORD, dto);
  }

  private send<T = void>(pattern: string, payload: unknown): Promise<T> {
    return firstValueFrom(
      this.usersClient.send<T>(pattern, payload).pipe(handleRpcError()),
    );
  }
}
