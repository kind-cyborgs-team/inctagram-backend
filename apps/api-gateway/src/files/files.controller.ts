import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { FilesService } from './files.service';
import { FileSwaggerDecorators } from './files.swagger.decorators';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @FileSwaggerDecorators.upload()
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only JPEG and PNG are allowed.',
      );
    }

    const maxSize = 20 * 1024 * 1024; // 20 MB
    if (file.size > maxSize) {
      throw new BadRequestException('File size too large. Max size is 20 MB.');
    }

    // TODO: Get userId from authenticated user once authorization is implemented.

    const { s3Key, url, bucket } = await this.filesService.uploadToS3(file);

    await this.filesService.notifyFilesService({
      s3Key,
      mimetype: file.mimetype,
      originalName: file.originalname,
      size: file.size,
      bucket,
      url,
      // ownerUserId: userId, // TODO: Add ownerUserId once authentication is implemented
    });

    return {
      s3Key,
      url,
      mimetype: file.mimetype,
      originalName: file.originalname,
      size: file.size,
    };
  }
}
