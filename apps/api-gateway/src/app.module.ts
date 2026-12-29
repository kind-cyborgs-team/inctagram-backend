import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';

import { CoreConfig, CoreModule } from '@app/common';
import {
  FILES_SERVICE,
  POSTS_SERVICE,
  USERS_SERVICE,
} from '@app/common/messaging/service-tokens';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { AccessTokenGuard } from './auth/guards/access-token.guard';
import { LocalAuthGuard } from './auth/guards/local-auth.guard';
import { RefreshTokenGuard } from './auth/guards/refresh-token.guard';
import { AccessJwtStrategy } from './auth/strategies/access-jwt.strategy';
import { LocalStrategy } from './auth/strategies/local.strategy';
import { RefreshJwtStrategy } from './auth/strategies/refresh-jwt.strategy';
import { FilesController } from './files/files.controller';
import { PostsController } from './posts/posts.controller';
import { SessionsController } from './sessions/sessions.controller';
import { UsersController } from './users/users.controller';

@Module({
  imports: [
    CoreModule,
    ThrottlerModule.forRoot([{ ttl: 10_000, limit: 5 }]), // 5 запросов / 10 сек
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
      {
        name: POSTS_SERVICE,
        imports: [CoreModule],
        inject: [CoreConfig],
        useFactory: (config: CoreConfig) => ({
          transport: Transport.TCP,
          options: {
            host: config.postsHost,
            port: config.postsPort,
          },
        }),
      },
      {
        name: FILES_SERVICE,
        imports: [CoreModule],
        inject: [CoreConfig],
        useFactory: (config: CoreConfig) => ({
          transport: Transport.TCP,
          options: {
            host: config.filesHost,
            port: config.filesPort,
          },
        }),
      },
    ]),
  ],
  controllers: [
    AppController,
    PostsController,
    UsersController,
    FilesController,
    SessionsController,
    AuthController,
  ],
  providers: [
    AppService,
    AccessTokenGuard,
    RefreshTokenGuard,
    AccessJwtStrategy,
    RefreshJwtStrategy,
    LocalAuthGuard,
    LocalStrategy,
  ],
})
export class AppModule {}
