import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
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
import { FilesController } from './files/files.controller';
import { PostsController } from './posts/posts.controller';
import { SessionsController } from './sessions/sessions.controller';
import { UsersController } from './users/users.controller';

@Module({
  imports: [
    CoreModule,
    ThrottlerModule.forRoot([{ ttl: 10_000, limit: 5 }]), // 5 запросов / 10 сек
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
  providers: [AppService, AccessTokenGuard],
})
export class AppModule {}
