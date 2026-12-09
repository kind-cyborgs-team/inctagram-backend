import { Module } from '@nestjs/common';

import { CoreModule } from '@app/common';
import { DatabaseModule } from '@app/database';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [DatabaseModule, CoreModule],
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
