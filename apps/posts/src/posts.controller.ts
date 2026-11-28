import { Controller, Get } from '@nestjs/common';

import { PostsService } from './posts.service';

@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get('health')
  getHealth(): string {
    return 'OK';
  }

  // TODO: Remove this endpoint
  @Get()
  getHello(): string {
    return this.postsService.getHello();
  }
}
