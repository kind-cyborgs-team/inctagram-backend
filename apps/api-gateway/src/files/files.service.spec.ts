import { ClientProxy } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';

import { S3Client } from '@aws-sdk/client-s3';
import { FileMetadata } from 'libs/common/src/messaging/files.patterns';
import { of, throwError } from 'rxjs';

import { CoreConfig } from '@app/common/core/core.config';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

import { FilesService } from './files.service';

// Mock S3Client
jest.mock('@aws-sdk/client-s3', () => {
  return {
    S3Client: jest.fn().mockImplementation(() => ({
      send: jest.fn(),
    })),
    PutObjectCommand: jest.fn(),
    DeleteObjectCommand: jest.fn(),
  };
});

describe('FilesService', () => {
  let service: FilesService;
  let s3ClientMock: jest.Mocked<S3Client>;
  let filesClientMock: jest.Mocked<ClientProxy>;

  const mockConfig = {
    s3Region: 'us-east-1',
    s3Endpoint: 'http://localhost:4566',
    s3AccessKeyId: 'test',
    s3SecretAccessKey: 'test',
    s3ForcePathStyle: true,
    s3Bucket: 'test-bucket',
  };

  const validFile = {
    originalname: 'test.png',
    mimetype: 'image/png',
    size: 1024,
    buffer: Buffer.from('test'),
  } as Express.Multer.File;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
        {
          provide: CoreConfig,
          useValue: mockConfig,
        },
        {
          provide: FILES_SERVICE,
          useValue: {
            send: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);
    // Access the private s3Client via casting to any for testing
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    s3ClientMock = (service as any).s3Client;
    filesClientMock = module.get(FILES_SERVICE);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('uploadToS3', () => {
    it('should upload successfully', async () => {
      s3ClientMock.send.mockResolvedValueOnce({} as never);

      const result = await service.uploadToS3(validFile);

      expect(result).toHaveProperty('s3Key');
      expect(result.bucket).toBe(mockConfig.s3Bucket);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3ClientMock.send).toHaveBeenCalled();
    });

    it('should throw error if upload fails', async () => {
      s3ClientMock.send.mockRejectedValueOnce(new Error('S3 Error') as never);

      await expect(service.uploadToS3(validFile)).rejects.toThrow('S3 Error');
    });
  });

  describe('deleteFromS3', () => {
    it('should delete successfully', async () => {
      s3ClientMock.send.mockResolvedValueOnce({} as never);

      await expect(
        service.deleteFromS3('key', 'bucket'),
      ).resolves.not.toThrow();
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(s3ClientMock.send).toHaveBeenCalled();
    });

    it('should throw error if deletion fails', async () => {
      s3ClientMock.send.mockRejectedValueOnce(
        new Error('Delete Error') as never,
      );

      await expect(service.deleteFromS3('key', 'bucket')).rejects.toThrow(
        'Delete Error',
      );
    });
  });

  describe('notifyFilesService', () => {
    it('should notify successfully', async () => {
      const metadata = {
        s3Key: 'key',
        url: 'url',
        bucket: 'bucket',
        mimetype: 'img',
        originalName: 'name',
        size: 10,
      };
      filesClientMock.send.mockReturnValue(of({}));

      await expect(
        service.notifyFilesService(metadata as unknown as FileMetadata),
      ).resolves.not.toThrow();
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(filesClientMock.send).toHaveBeenCalled();
    });

    it('should throw error if notification fails', async () => {
      const metadata = {
        s3Key: 'key',
        url: 'url',
        bucket: 'bucket',
        mimetype: 'img',
        originalName: 'name',
        size: 10,
      };
      filesClientMock.send.mockReturnValue(
        throwError(() => new Error('RPC Error')),
      );

      await expect(
        service.notifyFilesService(metadata as unknown as FileMetadata),
      ).rejects.toThrow('Http Exception');
    });
  });

  describe('uploadAndNotify', () => {
    it('should upload and notify successfully', async () => {
      s3ClientMock.send.mockResolvedValueOnce({} as never); // for uploadToS3
      filesClientMock.send.mockReturnValue(of({})); // for notifyFilesService

      const result = await service.uploadAndNotify(validFile);

      expect(result).toHaveProperty('s3Key');
      expect(result.mimetype).toBe(validFile.mimetype);
      expect(s3ClientMock.send.mock.calls).toHaveLength(1);
      expect(filesClientMock.send.mock.calls).toHaveLength(1);
    });

    it('should perform compensation (delete from S3) if notification fails', async () => {
      s3ClientMock.send.mockResolvedValueOnce({} as never); // for uploadToS3
      filesClientMock.send.mockReturnValue(
        throwError(() => new Error('Notification Failed')),
      ); // for notifyFilesService
      s3ClientMock.send.mockResolvedValueOnce({} as never); // for deleteFromS3 (compensation)

      await expect(service.uploadAndNotify(validFile)).rejects.toThrow(
        'Http Exception',
      );

      // Check if delete was called as compensation
      // The first call was upload, the second was delete
      expect(s3ClientMock.send.mock.calls).toHaveLength(2);
    });

    it('should log error if compensation also fails', async () => {
      const loggerSpy = jest
        .spyOn(service['logger'], 'error')
        .mockImplementation();

      s3ClientMock.send.mockResolvedValueOnce({} as never); // for uploadToS3
      filesClientMock.send.mockReturnValue(
        throwError(() => new Error('Notification Failed')),
      ); // for notifyFilesService
      s3ClientMock.send.mockRejectedValueOnce(
        new Error('Delete Failed') as never,
      ); // for deleteFromS3

      await expect(service.uploadAndNotify(validFile)).rejects.toThrow(
        'Http Exception',
      );

      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Compensation failed'),
      );

      loggerSpy.mockRestore();
    });
  });
});
