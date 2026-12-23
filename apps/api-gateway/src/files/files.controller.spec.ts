import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { FilesController } from './files.controller';
import { FilesService } from './files.service';

describe('FilesController', () => {
  let controller: FilesController;

  const mockFilesService = {
    uploadToS3: jest.fn(),
    notifyFilesService: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [
        {
          provide: FilesService,
          useValue: mockFilesService,
        },
      ],
    }).compile();

    controller = module.get<FilesController>(FilesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('uploadFile', () => {
    const validFile = {
      originalname: 'test.png',
      mimetype: 'image/png',
      size: 1024,
      buffer: Buffer.from('test'),
    } as Express.Multer.File;

    it('should upload file successfully', async () => {
      const s3Result = {
        s3Key: 'uploads/test.png',
        url: 'http://s3.com/uploads/test.png',
        bucket: 'test-bucket',
      };
      mockFilesService.uploadToS3.mockResolvedValue(s3Result);
      mockFilesService.notifyFilesService.mockResolvedValue(undefined);

      const result = await controller.uploadFile(validFile);

      expect(result).toEqual({
        s3Key: s3Result.s3Key,
        url: s3Result.url,
        mimetype: validFile.mimetype,
        originalName: validFile.originalname,
        size: validFile.size,
      });
      expect(mockFilesService.uploadToS3).toHaveBeenCalledWith(validFile);
      expect(mockFilesService.notifyFilesService).toHaveBeenCalled();
    });

    it('should throw error if file is not provided', async () => {
      await expect(
        controller.uploadFile(undefined as unknown as Express.Multer.File),
      ).rejects.toThrow(new BadRequestException('File is required'));
    });

    it('should throw error if file type is invalid', async () => {
      const invalidFile = {
        ...validFile,
        mimetype: 'application/pdf',
      };

      await expect(controller.uploadFile(invalidFile)).rejects.toThrow(
        new BadRequestException(
          'Invalid file type. Only JPEG and PNG are allowed.',
        ),
      );
    });

    it('should throw error if file size is too large', async () => {
      const largeFile = {
        ...validFile,
        size: 21 * 1024 * 1024, // 21 MB
      };

      await expect(controller.uploadFile(largeFile)).rejects.toThrow(
        new BadRequestException('File size too large. Max size is 20 MB.'),
      );
    });
  });
});
