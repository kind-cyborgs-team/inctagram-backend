import { Injectable, Logger } from '@nestjs/common';

import { FileMetadata } from '@app/common/messaging/files.patterns';
import { DatabaseService } from '@app/database';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  constructor(private readonly database: DatabaseService) {}

  async saveFileMetadata(metadata: FileMetadata): Promise<void> {
    try {
      await this.database.file.create({
        data: {
          s3Key: metadata.s3Key,
          mimetype: metadata.mimetype,
          originalName: metadata.originalName,
          size: metadata.size,
          bucket: metadata.bucket,
          url: metadata.url,
          ...(metadata.ownerUserId && { ownerUserId: metadata.ownerUserId }),
        },
      });
      this.logger.log(`Saved file metadata to database: ${metadata.s3Key}`);
    } catch (error) {
      this.logger.error(
        `Failed to save file metadata: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw error;
    }
  }
}
