import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

// import { CreateUserDto } from '@app/common/dto/users/create-user.dto';
// import type { UpdateUserPayload } from '@app/common/dto/users/update-user.dto';
import { USERS_PATTERNS } from '@app/common/messaging/users.patterns';

//import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(
    //private readonly usersService: UsersService
  ) {}

  @MessagePattern(USERS_PATTERNS.HEALTH)
  getHealth(): string {
    return 'OK';
  }

  // @MessagePattern(USERS_PATTERNS.CREATE)
  // create(@Payload() dto: CreateUserDto) {
  //   return this.usersService.create(dto);
  // }

  // @MessagePattern(USERS_PATTERNS.FIND_ALL)
  // findAll() {
  //   return this.usersService.findAll();
  // }

  // @MessagePattern(USERS_PATTERNS.FIND_BY_ID)
  // findById(@Payload() id: string) {
  //   return this.usersService.findById(id);
  // }

  // @MessagePattern(USERS_PATTERNS.UPDATE)
  // update(@Payload() data: UpdateUserPayload) {
  //   return this.usersService.update(data.id, data.dto);
  // }

  // @MessagePattern(USERS_PATTERNS.DELETE)
  // delete(@Payload() id: string) {
  //   return this.usersService.delete(id);
  // }
}
