import { Module } from '@nestjs/common';

import { CoreConfigModule } from '@app/common/core';
import { DatabaseModule } from '@app/database';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  // CoreModule подключает HTTP-фильтр, который на TCP перехватывает доменные ошибки.
  // HTTP-фильтр, HTTP-пайп и HTTP-интерцептор остаются в CoreModule и подключаются только в API Gateway.
  imports: [CoreConfigModule, DatabaseModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
