import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

import { USERS_PATTERNS } from '@app/common/messaging/users.patterns';

@Controller()
export class UsersController {
  constructor() {}

  @MessagePattern(USERS_PATTERNS.HEALTH)
  getHealth(): string {
    return 'OK';
  }
}
