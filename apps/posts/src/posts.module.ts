import { Module } from '@nestjs/common';

import { CoreConfigModule } from '@app/common/core';
import { DatabaseModule } from '@app/database';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  // CoreModule подключает HTTP-фильтр, который на TCP перехватывает доменные ошибки.
  // HTTP-фильтр, HTTP-пайп и HTTP-интерцептор остаются в CoreModule и подключаются только в API Gateway.
  imports: [CoreConfigModule, DatabaseModule],
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
