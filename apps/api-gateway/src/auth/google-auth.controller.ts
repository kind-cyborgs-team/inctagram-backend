import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { applyDecorators } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';

import type { Response } from 'express';
import { firstValueFrom } from 'rxjs';

import { CoreConfig } from '@app/common/core/core.config';
import type {
  ClientInfo,
  TokensPair,
} from '@app/common/dto/auth/auth.payloads';
import type { AccessTokenViewDto } from '@app/common/dto/auth/output/access-token-view.dto';
import { handleRpcError } from '@app/common/exceptions';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

import { GetClientInfo } from '../common/decorators/client-info.decorator';
import { setRefreshCookie } from './auth-cookie';
import { GoogleAuthService } from './google-auth.service';

export const GOOGLE_AUTH_TAG = 'Google-OAuth2';

export const GoogleAuthSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(GOOGLE_AUTH_TAG)),

  googleLogin: () =>
    applyDecorators(
      ApiOperation({ summary: 'Try login user to the system with google' }),
      ApiResponse({
        status: 200,
        description:
          'Success, returns access token and user email as query parameters, and refresh token as a cookie',
      }),
      ApiResponse({
        status: 429,
        description:
          'More than 5 attempts from one IP address within 10 seconds',
      }),
    ),

  googleCallback: () =>
    applyDecorators(
      ApiOperation({ summary: 'Google callback' }),
      ApiResponse({ status: 200, description: 'Success' }),
    ),
};

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class GoogleAuthController {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly usersClient: ClientProxy,
    private readonly config: CoreConfig,
    private readonly googleAuthService: GoogleAuthService,
  ) {}

  @Get('google/login')
  @GoogleAuthSwaggerDecorators.googleLogin()
  googleLogin(
    @Query('redirect_url') redirectUrl: string,
    @Res() res: Response,
  ) {
    const state = Buffer.from(JSON.stringify({ redirectUrl })).toString(
      'base64',
    );
    res.redirect(`/auth/google/callback?state=${state}`);
  }

  @Post('google/callback')
  @HttpCode(HttpStatus.CREATED)
  @GoogleAuthSwaggerDecorators.googleCallback()
  async googleCallback(
    @Body() dto: { redirectUrl: string; code: string },
    @GetClientInfo() client: ClientInfo,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenViewDto> {
    const { user } = await this.googleAuthService.exchangeCode(
      dto.code,
      dto.redirectUrl,
    );
    const tokens = await this.send<TokensPair>(AUTH_PATTERNS.LOGIN, {
      userId: user.id,
      client,
    });
    setRefreshCookie(res, tokens.refreshToken, this.config.useSecureCookies);

    return { accessToken: tokens.accessToken };
  }

  private send<T = void>(pattern: string, payload: unknown): Promise<T> {
    return firstValueFrom(
      this.usersClient.send<T>(pattern, payload).pipe(handleRpcError()),
    );
  }
}
