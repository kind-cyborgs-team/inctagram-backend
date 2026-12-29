import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import { firstValueFrom } from 'rxjs';

import { CreatePostDto } from '@app/common/dto/posts/create-post.dto';
import {
  UpdatePostDto,
  UpdatePostPayload,
} from '@app/common/dto/posts/update-post.dto';
import { handleRpcError } from '@app/common/exceptions';
import { POSTS_PATTERNS } from '@app/common/messaging/posts.patterns';
import { POSTS_SERVICE } from '@app/common/messaging/service-tokens';

import { PostSwaggerDecorators } from './posts.swagger.decorators';

@Controller('posts')
@PostSwaggerDecorators.apiTags()
export class PostsController {
  constructor(
    @Inject(POSTS_SERVICE)
    private readonly postsClient: ClientProxy,
  ) {}

  @Get('health')
  getHealth() {
    return firstValueFrom(
      this.postsClient.send(POSTS_PATTERNS.HEALTH, {}).pipe(handleRpcError()),
    );
  }

  @Post()
  @PostSwaggerDecorators.create()
  create(@Body() dto: CreatePostDto) {
    return firstValueFrom(
      this.postsClient.send(POSTS_PATTERNS.CREATE, dto).pipe(handleRpcError()),
    );
  }

  @Get()
  @PostSwaggerDecorators.findAll()
  findAll() {
    return firstValueFrom(
      this.postsClient.send(POSTS_PATTERNS.FIND_ALL, {}).pipe(handleRpcError()),
    );
  }

  @Get(':id')
  @PostSwaggerDecorators.findById()
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return firstValueFrom(
      this.postsClient
        .send(POSTS_PATTERNS.FIND_BY_ID, id)
        .pipe(handleRpcError()),
    );
  }

  @Put(':id')
  @PostSwaggerDecorators.update()
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePostDto) {
    const payload: UpdatePostPayload = { id, dto };

    return firstValueFrom(
      this.postsClient
        .send(POSTS_PATTERNS.UPDATE, payload)
        .pipe(handleRpcError()),
    );
  }

  @Delete(':id')
  @PostSwaggerDecorators.delete()
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return firstValueFrom(
      this.postsClient.send(POSTS_PATTERNS.DELETE, id).pipe(handleRpcError()),
    );
  }
}
