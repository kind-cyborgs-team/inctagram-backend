import { Injectable, NotFoundException } from '@nestjs/common';

import { DatabaseService } from '@app/database';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateUserDto) {
    return this.databaseService.user.create({
      data: {
        login: dto.login,
      },
    });
  }

  async findAll() {
    return this.databaseService.user.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string) {
    const user = await this.databaseService.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findById(id);

    return this.databaseService.user.update({
      where: { id },
      data: {
        login: dto.login,
      },
    });
  }

  async delete(id: string) {
    await this.findById(id);

    return this.databaseService.user.delete({
      where: { id },
    });
  }
}
