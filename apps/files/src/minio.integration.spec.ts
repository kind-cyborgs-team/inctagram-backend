import {
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';

const MINIO_ENDPOINT = process.env.S3_ENDPOINT ?? 'http://localhost:9000';

const MINIO_REGION = process.env.S3_REGION ?? 'us-east-1';

const MINIO_ACCESS_KEY = process.env.S3_ACCESS_KEY ?? 'minioadmin';

const MINIO_SECRET_KEY = process.env.S3_SECRET_KEY ?? 'minioadmin';

const BUCKET_NAME = 'inctagram-test';

const minioClient = new S3Client({
  endpoint: MINIO_ENDPOINT,
  region: MINIO_REGION,
  credentials: {
    accessKeyId: MINIO_ACCESS_KEY,
    secretAccessKey: MINIO_SECRET_KEY,
  },
  forcePathStyle: true,
});

const minioTest = process.env.RUN_MINIO_TESTS === 'true' ? it : it.skip;

describe('MinIO integration', () => {
  afterAll(() => {
    minioClient.destroy();
  });

  minioTest(
    'should upload a file to inctagram-test and download it',
    async () => {
      // 1. Проверяем доступность бакета
      await expect(
        minioClient.send(
          new HeadBucketCommand({
            Bucket: BUCKET_NAME,
          }),
        ),
      ).resolves.toBeDefined();

      // 2. Создаём тестовый файл
      const fileContent = Buffer.from(
        'Inctagram MinIO integration test',
        'utf-8',
      );

      const fileKey = `integration-tests/${randomUUID()}.txt`;

      // 3. Загружаем файл
      const uploadResult = await minioClient.send(
        new PutObjectCommand({
          Bucket: BUCKET_NAME,
          Key: fileKey,
          Body: fileContent,
          ContentType: 'text/plain',
        }),
      );

      expect(uploadResult.$metadata.httpStatusCode).toBe(200);

      // 4. Проверяем, что объект существует
      const headResult = await minioClient.send(
        new HeadObjectCommand({
          Bucket: BUCKET_NAME,
          Key: fileKey,
        }),
      );

      expect(headResult.ContentLength).toBe(fileContent.length);
      expect(headResult.ContentType).toBe('text/plain');

      // 5. Скачиваем объект обратно
      const downloadResult = await minioClient.send(
        new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: fileKey,
        }),
      );

      expect(downloadResult.Body).toBeDefined();

      const downloadedContent = await downloadResult.Body!.transformToString();

      expect(downloadedContent).toBe(fileContent.toString('utf-8'));

      console.log('MinIO upload successful');
      console.log(`Bucket: ${BUCKET_NAME}`);
      console.log(`Key: ${fileKey}`);
    },
    30000,
  );
});
