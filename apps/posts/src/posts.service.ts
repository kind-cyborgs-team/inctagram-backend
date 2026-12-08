import { Injectable, NotFoundException } from '@nestjs/common';

import { DatabaseService } from '@app/database';

import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreatePostDto) {
    return this.databaseService.post.create({
      data: {
        title: dto.title,
        content: dto.content,
        user: {
          connect: {
            id: dto.userId,
          },
        },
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
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    return post;
  }

  async update(id: string, dto: UpdatePostDto) {
    await this.findById(id);

    return this.databaseService.post.update({
      where: { id },
      data: {
        title: dto.title,
        content: dto.content,
      },
      include: {
        user: true,
      },
    });
  }

  async delete(id: string) {
    await this.findById(id);

    return this.databaseService.post.delete({
      where: { id },
      include: {
        user: true,
      },
    });
  }
}
