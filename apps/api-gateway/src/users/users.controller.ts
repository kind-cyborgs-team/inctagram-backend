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

import { CreateUserDto } from '@app/common/dto/users/create-user.dto';
import {
  UpdateUserDto,
  UpdateUserPayload,
} from '@app/common/dto/users/update-user.dto';
import { handleRpcError } from '@app/common/exceptions';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';
import { USERS_PATTERNS } from '@app/common/messaging/users.patterns';

import { UserSwaggerDecorators } from './users.swagger.decorators';

@Controller('users')
@UserSwaggerDecorators.apiTags()
export class UsersController {
  constructor(
    @Inject(USERS_SERVICE)
    private readonly usersClient: ClientProxy,
  ) {}

  @Get('health')
  getHealth() {
    return firstValueFrom(
      this.usersClient.send(USERS_PATTERNS.HEALTH, {}).pipe(handleRpcError()),
    );
  }

  @Post()
  @UserSwaggerDecorators.create()
  create(@Body() dto: CreateUserDto) {
    return firstValueFrom(
      this.usersClient.send(USERS_PATTERNS.CREATE, dto).pipe(handleRpcError()),
    );
  }

  @Get()
  @UserSwaggerDecorators.findAll()
  findAll() {
    return firstValueFrom(
      this.usersClient.send(USERS_PATTERNS.FIND_ALL, {}).pipe(handleRpcError()),
    );
  }

  @Get(':id')
  @UserSwaggerDecorators.findById()
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return firstValueFrom(
      this.usersClient
        .send(USERS_PATTERNS.FIND_BY_ID, id)
        .pipe(handleRpcError()),
    );
  }

  @Put(':id')
  @UserSwaggerDecorators.update()
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    const payload: UpdateUserPayload = { id, dto };

    return firstValueFrom(
      this.usersClient
        .send(USERS_PATTERNS.UPDATE, payload)
        .pipe(handleRpcError()),
    );
  }

  @Delete(':id')
  @UserSwaggerDecorators.delete()
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return firstValueFrom(
      this.usersClient.send(USERS_PATTERNS.DELETE, id).pipe(handleRpcError()),
    );
  }
}
