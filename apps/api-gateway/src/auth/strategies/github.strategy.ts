import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { PassportStrategy } from '@nestjs/passport';

import { UserModel } from '@generated/prisma/models';
import { Profile, Strategy } from 'passport-github2';
import { firstValueFrom } from 'rxjs';

import { CoreConfig } from '@app/common';
import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(
    @Inject(USERS_SERVICE) private readonly usersClient: ClientProxy,
    @Inject(CoreConfig) config: CoreConfig,
  ) {
    super({
      clientID: config.githubClientId as string,
      clientSecret: config.githubClientSecret as string,
      callbackURL: config.githubCallbackUrl as string,
      scope: ['user:email'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: Profile) {
    const { emails, displayName, photos } = profile;
    const email = emails?.[0]?.value;
    const avatarUrl = photos?.[0]?.value;

    if (!email) {
      return null;
    }

    // Call users service to find/create user
    const user = await firstValueFrom<UserModel>(
      this.usersClient.send(AUTH_PATTERNS.FIND_OR_CREATE_OAUTH_USER, {
        email,
        userName: displayName || undefined,
        avatarUrl,
        provider: 'github',
      }),
    );

    return {
      userId: user.id,
      email: user.email,
    };
  }
}
