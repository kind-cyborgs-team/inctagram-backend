import { Injectable, Logger } from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

import {
  FileUploadRequest,
  FileUploadResponse,
} from '@app/common/messaging/files.patterns';
import { DatabaseService } from '@app/database';

import { S3Service } from './s3.service';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly s3: S3Service,
  ) {}

  async upload({
    bufferBase64,
    ...meta
  }: FileUploadRequest): Promise<FileUploadResponse> {
    const s3Key = `uploads/${randomUUID()}${extname(meta.originalName).toLowerCase()}`;

    const { bucket, url } = await this.s3.upload(
      s3Key,
      Buffer.from(bufferBase64, 'base64'),
      meta.mimetype,
    );

    try {
      const file = await this.database.file.create({
        data: { ...meta, s3Key, bucket, url },
      });

      return {
        id: file.id,
        s3Key,
        url,
        bucket,
        mimetype: file.mimetype,
        originalName: file.originalName,
        size: file.size,
      };
    } catch (error) {
      // Компенсация: запись в БД не создана, удаляем объект из хранилища.
      await this.s3.delete(s3Key, bucket).catch((deleteError: unknown) => {
        this.logger.error(
          `Orphaned object ${s3Key} in ${bucket}: ${String(deleteError)}`,
        );
      });
      throw error;
    }
  }
}
