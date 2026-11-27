import { Controller, Get } from '@nestjs/common';

import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('health')
  getHealth(): string {
    return 'OK';
  }

  // TODO: Remove this endpoint
  @Get()
  getHello(): string {
    return this.usersService.getHello();
  }
}
