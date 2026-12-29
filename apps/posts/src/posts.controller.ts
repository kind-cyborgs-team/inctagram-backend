<<<<<<< HEAD
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';

import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get('health')
=======
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { CreatePostDto } from '@app/common/dto/posts/create-post.dto';
import type { UpdatePostPayload } from '@app/common/dto/posts/update-post.dto';
import { POSTS_PATTERNS } from '@app/common/messaging/posts.patterns';

import { PostsService } from './posts.service';

@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @MessagePattern(POSTS_PATTERNS.HEALTH)
>>>>>>> origin/develop
  getHealth(): string {
    return 'OK';
  }

<<<<<<< HEAD
  @Post()
  create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @Get()
=======
  @MessagePattern(POSTS_PATTERNS.CREATE)
  create(@Payload() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @MessagePattern(POSTS_PATTERNS.FIND_ALL)
>>>>>>> origin/develop
  findAll() {
    return this.postsService.findAll();
  }

<<<<<<< HEAD
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.postsService.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePostDto) {
    return this.postsService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
=======
  @MessagePattern(POSTS_PATTERNS.FIND_BY_ID)
  findById(@Payload() id: string) {
    return this.postsService.findById(id);
  }

  @MessagePattern(POSTS_PATTERNS.UPDATE)
  update(@Payload() data: UpdatePostPayload) {
    return this.postsService.update(data.id, data.dto);
  }

  @MessagePattern(POSTS_PATTERNS.DELETE)
  delete(@Payload() id: string) {
>>>>>>> origin/develop
    return this.postsService.delete(id);
  }
}
