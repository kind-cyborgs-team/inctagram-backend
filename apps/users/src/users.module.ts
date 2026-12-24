import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { CoreConfigModule } from '@app/common/core';
import { DatabaseModule } from '@app/database';

import { AuthModule } from './modules/auth/auth.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { UsersController } from './users.controller';

//import { UsersService } from './users.service';

@Module({
  // CoreModule подключает HTTP-фильтр, который на TCP перехватывает доменные ошибки.
  // HTTP-фильтр, HTTP-пайп и HTTP-интерцептор остаются в CoreModule и подключаются только в API Gateway.
  imports: [
    CoreConfigModule,
    DatabaseModule,
    CqrsModule.forRoot(),
    AuthModule,
    SessionsModule,
  ],
  controllers: [UsersController],
  providers: [],
})
export class UsersModule {}
