import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { FILES_PATTERNS } from '@app/common/messaging/files.patterns';
import type { FileUploadRequest } from '@app/common/messaging/files.patterns';

import { FilesService } from './files.service';

@Controller()
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @MessagePattern(FILES_PATTERNS.HEALTH)
  getHealth(): string {
    return 'OK';
  }

  @MessagePattern(FILES_PATTERNS.UPLOAD)
  upload(@Payload() data: FileUploadRequest) {
    return this.filesService.upload(data);
  }
}
