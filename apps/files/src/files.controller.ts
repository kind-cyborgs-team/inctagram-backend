import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

import { FILES_PATTERNS } from '@app/common/messaging/files.patterns';

@Controller()
export class FilesController {
  @MessagePattern(FILES_PATTERNS.HEALTH)
  getHealth(): string {
    return 'OK';
  }
}
