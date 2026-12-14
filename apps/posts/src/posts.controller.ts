import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { CreatePostDto } from '@app/common/dto/posts/create-post.dto';
import { UpdatePostDto } from '@app/common/dto/posts/update-post.dto';
import { POSTS_PATTERNS } from '@app/common/messaging/posts.patterns';

import { PostsService } from './posts.service';

@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @MessagePattern(POSTS_PATTERNS.HEALTH)
  getHealth(): string {
    return 'OK';
  }

  @MessagePattern(POSTS_PATTERNS.CREATE)
  create(@Payload() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @MessagePattern(POSTS_PATTERNS.FIND_ALL)
  findAll() {
    return this.postsService.findAll();
  }

  @MessagePattern(POSTS_PATTERNS.FIND_BY_ID)
  findById(@Payload() id: string) {
    return this.postsService.findById(id);
  }

  @MessagePattern(POSTS_PATTERNS.UPDATE)
  update(@Payload() data: { id: string; dto: UpdatePostDto }) {
    return this.postsService.update(data.id, data.dto);
  }

  @MessagePattern(POSTS_PATTERNS.DELETE)
  delete(@Payload() id: string) {
    return this.postsService.delete(id);
  }
}
