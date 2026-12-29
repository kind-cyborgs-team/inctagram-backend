import { Test } from '@nestjs/testing';

import { DatabaseService } from '@app/database';

import { FilesService } from './files.service';
import { S3Service } from './s3.service';

describe('FilesService', () => {
  let service: FilesService;
  const database = { file: { create: jest.fn() } };
  const s3 = { upload: jest.fn(), delete: jest.fn() };

  const request = {
    originalName: 'a.PNG',
    mimetype: 'image/png',
    size: 1,
    bufferBase64: 'YQ==',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    s3.upload.mockResolvedValue({ bucket: 'b', url: 'u' });
    s3.delete.mockResolvedValue(undefined);

    const module = await Test.createTestingModule({
      providers: [
        FilesService,
        { provide: DatabaseService, useValue: database },
        { provide: S3Service, useValue: s3 },
      ],
    }).compile();

    service = module.get(FilesService);
  });

  it('uploads and saves metadata', async () => {
    database.file.create.mockResolvedValue({ id: '1', ...request });

    const result = await service.upload(request);

    expect(result.id).toBe('1');
    expect(result.s3Key).toMatch(/^uploads\/[\w-]+\.png$/);
    expect(s3.delete).not.toHaveBeenCalled();
  });

  it('deletes object if database fails', async () => {
    database.file.create.mockRejectedValue(new Error('db'));

    await expect(service.upload(request)).rejects.toThrow('db');
    expect(s3.delete).toHaveBeenCalled();
  });
});
