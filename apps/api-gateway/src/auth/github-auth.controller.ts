import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Query,
  Req,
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
  RefreshTokensPayload,
  TokensPair,
} from '@app/common/dto/auth/auth.payloads';
import type { AccessTokenViewDto } from '@app/common/dto/auth/output/access-token-view.dto';
import { handleRpcError } from '@app/common/exceptions';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

import { GetClientInfo } from '../common/decorators/client-info.decorator';
import { RefreshToken } from '../common/decorators/refresh-token.decorator';
import { setRefreshCookie } from './auth-cookie';
import { GithubAuthSwaggerDecorators } from './github.swagger.decorators';
import { GithubAuthGuard } from './guards/github-auth.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';

interface GithubAuthRequest {
  user: {
    userId: string;
    email: string;
  };
  query: {
    state?: string;
  };
}

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class GithubAuthController {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly usersClient: ClientProxy,
    private readonly config: CoreConfig,
  ) {}

  @Get('github/login')
  @GithubAuthSwaggerDecorators.githubLogin()
  githubLogin(
    @Query('redirect_url') redirectUrl: string,
    @Res() res: Response,
  ) {
    const state = Buffer.from(JSON.stringify({ redirectUrl })).toString(
      'base64',
    );
    res.redirect(`/auth/github/auth?state=${state}`);
  }

  @Get('github/auth')
  @UseGuards(GithubAuthGuard)
  @GithubAuthSwaggerDecorators.githubCallback()
  async githubAuth(
    @Req() req: GithubAuthRequest,
    @GetClientInfo() client: ClientInfo,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { userId, email } = req.user;

    let redirectUrl = 'http://localhost:3000';
    if (req.query.state) {
      try {
        const state: unknown = JSON.parse(
          Buffer.from(req.query.state, 'base64').toString(),
        );
        if (
          typeof state === 'object' &&
          state !== null &&
          'redirectUrl' in state &&
          typeof state.redirectUrl === 'string'
        ) {
          redirectUrl = state.redirectUrl;
        }
      } catch {
        // ignore
      }
    }

    const tokens = await this.send<TokensPair>(AUTH_PATTERNS.LOGIN, {
      userId,
      client,
    });
    setRefreshCookie(res, tokens.refreshToken, this.config.useSecureCookies);

    const redirectUrlWithTokens = `${redirectUrl}?accessToken=${tokens.accessToken}&email=${email}`;
    return res.redirect(redirectUrlWithTokens);
  }

  @Post('github/update-tokens')
  @HttpCode(HttpStatus.OK)
  @GithubAuthSwaggerDecorators.githubUpdateTokens()
  @UseGuards(RefreshTokenGuard)
  async githubUpdateTokens(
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

  private send<T = void>(pattern: string, payload: unknown): Promise<T> {
    return firstValueFrom(
      this.usersClient.send<T>(pattern, payload).pipe(handleRpcError()),
    );
  }
}
