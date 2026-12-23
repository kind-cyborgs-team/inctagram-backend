import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

import { FILES_PATTERNS } from '@app/common/messaging/files.patterns';
import type { FileMetadata } from '@app/common/messaging/files.patterns';

import { FilesService } from './files.service';

@Controller()
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @MessagePattern(FILES_PATTERNS.HEALTH)
  getHealth(): string {
    return 'OK';
  }

  @MessagePattern(FILES_PATTERNS.FILE_UPLOADED)
  async handleFileUpload(metadata: FileMetadata): Promise<void> {
    await this.filesService.saveFileMetadata(metadata);
  }
}
