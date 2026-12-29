import { Injectable } from '@nestjs/common';

import { DomainException, DomainExceptionCode } from '@app/common';
import { CreatePostDto } from '@app/common/dto/posts/create-post.dto';
import { UpdatePostDto } from '@app/common/dto/posts/update-post.dto';
import { DatabaseService } from '@app/database';

@Injectable()
export class PostsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreatePostDto) {
    return this.databaseService.post.create({
      data: {
        title: dto.title,
        content: dto.content,
        userId: dto.userId,
      },
      include: {
        user: true,
      },
    });
  }

  async findAll() {
    return this.databaseService.post.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: true,
      },
    });
  }

  async findById(id: string) {
    const post = await this.databaseService.post.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });

    if (!post) {
      throw new DomainException({
        code: DomainExceptionCode.NotFound,
        message: `Post with ID ${id} not found`,
      });
    }

    return post;
  }

  async update(id: string, dto: UpdatePostDto) {
    await this.findById(id);

    // include на записи открывает транзакцию. Удалённый пулер её не завершает,
    // и запрос висит до таймаута.
    await this.databaseService.post.update({
      where: { id },
      data: {
        title: dto.title,
        content: dto.content,
      },
    });

    return this.findById(id);
  }

  async delete(id: string) {
    const post = await this.findById(id);

    await this.databaseService.post.delete({
      where: { id },
    });

    return post;
  }
}
