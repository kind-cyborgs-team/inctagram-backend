import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

import { CoreConfig, CoreModule } from '@app/common';
import {
  POSTS_SERVICE,
  USERS_SERVICE,
} from '@app/common/messaging/service-tokens';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FilesModule } from './files/files.module';
import { PostsController } from './posts/posts.controller';
import { UsersController } from './users/users.controller';

@Module({
  imports: [
    CoreModule,
    FilesModule,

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
    ]),
  ],
  controllers: [AppController, PostsController, UsersController],
  providers: [AppService],
})
export class AppModule {}
