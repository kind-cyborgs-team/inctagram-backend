import { Injectable } from '@nestjs/common';

import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import { CoreConfig } from '@app/common/core';

@Injectable()
export class S3Service {
  private readonly client: S3Client;

  constructor(private readonly config: CoreConfig) {
    this.client = new S3Client({
      region: config.s3Region,
      endpoint: config.s3Endpoint,
      credentials: {
        accessKeyId: config.s3AccessKeyId,
        secretAccessKey: config.s3SecretAccessKey,
      },
      forcePathStyle: config.s3ForcePathStyle,
    });
  }

  async upload(
    key: string,
    body: Buffer,
    contentType: string,
  ): Promise<{ bucket: string; url: string }> {
    const bucket = this.config.s3Bucket;

    await this.client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );

    return { bucket, url: `${this.config.s3PublicUrl}/${key}` };
  }

  async delete(key: string, bucket: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: key }),
    );
  }
}
