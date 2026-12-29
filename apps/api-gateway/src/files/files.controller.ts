import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';

import { firstValueFrom } from 'rxjs';

import { handleRpcError } from '@app/common/exceptions';
import {
  ALLOWED_MIME_TYPES,
  FILES_PATTERNS,
  FileUploadRequest,
  MAX_FILE_SIZE,
} from '@app/common/messaging/files.patterns';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

import { FileSwaggerDecorators } from './files.swagger.decorators';

@Controller('files')
@FileSwaggerDecorators.apiTags()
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

  @Post('upload')
  @FileSwaggerDecorators.upload()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE } }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only JPEG and PNG are allowed.',
      );
    }

    // TODO: брать ownerUserId из авторизованного пользователя.
    const payload: FileUploadRequest = {
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      bufferBase64: file.buffer.toString('base64'),
    };

    return firstValueFrom(
      this.filesClient
        .send(FILES_PATTERNS.UPLOAD, payload)
        .pipe(handleRpcError()),
    );
  }
}
