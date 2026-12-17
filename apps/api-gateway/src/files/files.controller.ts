import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import { firstValueFrom } from 'rxjs';

import { handleRpcError } from '@app/common/exceptions';
import { FILES_PATTERNS } from '@app/common/messaging/files.patterns';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

@Controller('files')
export class FilesController {
  constructor(
    @Inject(FILES_SERVICE)
    private readonly filesClient: ClientProxy,
  ) {}

  @Get('health')
  getHealth() {
    return firstValueFrom(
      this.filesClient.send(FILES_PATTERNS.HEALTH, {}).pipe(handleRpcError()),
    );
  }
}
