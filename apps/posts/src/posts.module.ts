import { Module } from '@nestjs/common';

<<<<<<< HEAD
import { CoreModule } from '@app/common';
=======
import { CoreConfigModule } from '@app/common/core';
>>>>>>> origin/develop
import { DatabaseModule } from '@app/database';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
<<<<<<< HEAD
  imports: [CoreModule, DatabaseModule],
=======
  // CoreModule подключает HTTP-фильтр, который на TCP перехватывает доменные ошибки.
  // HTTP-фильтр, HTTP-пайп и HTTP-интерцептор остаются в CoreModule и подключаются только в API Gateway.
  imports: [CoreConfigModule, DatabaseModule],
>>>>>>> origin/develop
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
