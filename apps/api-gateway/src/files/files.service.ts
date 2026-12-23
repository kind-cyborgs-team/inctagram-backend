import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { firstValueFrom } from 'rxjs';

import { CoreConfig } from '@app/common/core/core.config';
import { handleRpcError } from '@app/common/exceptions';
import {
  FILES_PATTERNS,
  FileMetadata,
} from '@app/common/messaging/files.patterns';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);
  private readonly s3Client: S3Client;

  constructor(
    private readonly config: CoreConfig,
    @Inject(FILES_SERVICE) private readonly filesClient: ClientProxy,
  ) {
    this.s3Client = new S3Client({
      region: this.config.s3Region,
      endpoint: this.config.s3Endpoint,
      credentials: {
        accessKeyId: this.config.s3AccessKeyId,
        secretAccessKey: this.config.s3SecretAccessKey,
      },
      forcePathStyle: this.config.s3ForcePathStyle,
    });
  }

  async uploadToS3(
    file: Express.Multer.File,
  ): Promise<{ s3Key: string; url: string; bucket: string }> {
    const s3Key = `uploads/${Date.now()}-${file.originalname}`;
    const bucket = this.config.s3Bucket;
    const url = this.config.s3ForcePathStyle
      ? `${this.config.s3Endpoint}/${bucket}/${s3Key}`
      : `https://${bucket}.${this.config.s3Endpoint}/${s3Key}`;

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: s3Key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      this.logger.log(
        `Successfully uploaded ${file.originalname} to S3: ${s3Key}`,
      );
      return { s3Key, url, bucket };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to upload ${file.originalname} to S3: ${errorMessage}`,
      );
      throw error;
    }
  }

  async deleteFromS3(s3Key: string, bucket: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({ Bucket: bucket, Key: s3Key }),
      );
      this.logger.log(`Successfully deleted ${s3Key} from S3 bucket ${bucket}`);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to delete ${s3Key} from S3: ${errorMessage}`);
      throw error;
    }
  }

  async notifyFilesService(fileMetadata: FileMetadata): Promise<void> {
    try {
      await firstValueFrom(
        this.filesClient
          .send(FILES_PATTERNS.FILE_UPLOADED, fileMetadata)
          .pipe(handleRpcError()),
      );
      this.logger.log(
        `Notified files service about uploaded file: ${fileMetadata.s3Key}`,
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to notify files service: ${errorMessage}`);
      throw error;
    }
  }

  async uploadAndNotify(file: Express.Multer.File): Promise<{
    s3Key: string;
    url: string;
    mimetype: string;
    originalName: string;
    size: number;
  }> {
    const { s3Key, url, bucket } = await this.uploadToS3(file);

    try {
      await this.notifyFilesService({
        s3Key,
        mimetype: file.mimetype,
        originalName: file.originalname,
        size: file.size,
        bucket,
        url,
      });

      return {
        s3Key,
        url,
        mimetype: file.mimetype,
        originalName: file.originalname,
        size: file.size,
      };
    } catch (error) {
      this.logger.error(
        `Notification failed for ${s3Key}. Initiating compensation: deleting file from S3.`,
      );
      try {
        await this.deleteFromS3(s3Key, bucket);
      } catch (deleteError) {
        const errorMessage =
          deleteError instanceof Error
            ? deleteError.message
            : String(deleteError);
        this.logger.error(
          `Compensation failed: could not delete ${s3Key} from S3. Manual cleanup may be required. ${errorMessage}`,
        );
      }
      throw error;
    }
  }
}
