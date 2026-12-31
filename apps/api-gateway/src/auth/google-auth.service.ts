import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import { UserModel } from '@generated/prisma/models/User';
import { firstValueFrom } from 'rxjs';

import { CoreConfig } from '@app/common/core/core.config';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

@Injectable()
export class GoogleAuthService {
  constructor(
    @Inject(USERS_SERVICE) private readonly usersClient: ClientProxy,
    private readonly config: CoreConfig,
  ) {}

  async exchangeCode(code: string, redirectUrl: string) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('Google OAuth credentials are not configured');
    }

    // 1. Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUrl,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const error: unknown = await tokenResponse.json();
      throw new Error(
        `Failed to exchange code for tokens: ${JSON.stringify(error)}`,
      );
    }

    const tokens = (await tokenResponse.json()) as {
      access_token: string;
      id_token: string;
    };

    // 2. Get user info using access_token
    const userResponse = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      },
    );

    if (!userResponse.ok) {
      const error: unknown = await userResponse.json();
      throw new Error(`Failed to fetch user info: ${JSON.stringify(error)}`);
    }

    const userInfo = (await userResponse.json()) as {
      id: string;
      email: string;
      name: string;
      picture: string;
    };

    // 3. Find or create user via users service
    const user = await firstValueFrom(
      this.usersClient.send<UserModel>(
        AUTH_PATTERNS.FIND_OR_CREATE_OAUTH_USER,
        {
          email: userInfo.email,
          userName: userInfo.name,
          avatarUrl: userInfo.picture,
          provider: 'google',
        },
      ),
    );

    // Note: The users service should return the user object with id and email
    return {
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }
}
