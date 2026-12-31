import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PassportModule } from '@nestjs/passport';

import { CoreConfig, CoreModule } from '@app/common';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';

import { AuthController } from './auth.controller';
import { GoogleAuthService } from './google-auth.service';
import { AccessTokenGuard } from './guards/access-token.guard';
import { GithubAuthGuard } from './guards/github-auth.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { AccessJwtStrategy } from './strategies/access-jwt.strategy';
import { GithubStrategy } from './strategies/github.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { RefreshJwtStrategy } from './strategies/refresh-jwt.strategy';

@Module({
  imports: [
    CoreModule,
    PassportModule.register({ defaultStrategy: 'jwt', session: false }),
    JwtModule.register({}),
    ClientsModule.registerAsync([
      {
        name: USERS_SERVICE,
        imports: [CoreModule],
        inject: [CoreConfig],
        useFactory: (config: CoreConfig) => ({
          transport: Transport.TCP,
          options: {
            host: config.usersHost,
            port: config.usersPort,
          },
        }),
      },
    ]),
  ],
  controllers: [AuthController],
  providers: [
    GithubStrategy,
    GoogleStrategy,
    GithubAuthGuard,
    GoogleAuthGuard,
    AccessJwtStrategy,
    LocalStrategy,
    RefreshJwtStrategy,
    AccessTokenGuard,
    LocalAuthGuard,
    RefreshTokenGuard,
    GoogleAuthService,
  ],
  exports: [
    AccessTokenGuard,
    RefreshTokenGuard,
    GithubAuthGuard,
    GoogleAuthGuard,
    AccessJwtStrategy,
    LocalStrategy,
    RefreshJwtStrategy,
  ],
})
export class AuthModule {}
