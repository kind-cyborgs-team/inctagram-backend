import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { PassportStrategy } from '@nestjs/passport';

import { UserModel } from '@generated/prisma/models';
import { Profile, Strategy } from 'passport-google-oauth20';
import { firstValueFrom } from 'rxjs';

import { CoreConfig } from '@app/common';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    @Inject(USERS_SERVICE) private readonly usersClient: ClientProxy,
    @Inject(CoreConfig) private readonly config: CoreConfig,
  ) {
    super({
      clientID: config.googleClientId as string,
      clientSecret: config.googleClientSecret as string,
      callbackURL: config.googleCallbackUrl as string,
      scope: ['profile', 'email'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: Profile) {
    const email = profile.emails?.[0]?.value;
    const userName = profile.displayName;
    const avatarUrl = profile._json?.picture;

    if (!email) {
      throw new Error('No email found from Google profile');
    }

    // Call users service to find/create user
    const user = await firstValueFrom<UserModel>(
      this.usersClient.send(AUTH_PATTERNS.FIND_OR_CREATE_OAUTH_USER, {
        email,
        userName,
        avatarUrl,
        provider: 'google',
      }),
    );

    return {
      userId: user.id,
      email: user.email,
    };
  }
}
