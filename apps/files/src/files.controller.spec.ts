import { Test } from '@nestjs/testing';

import { FilesController } from './files.controller';
import { FilesService } from './files.service';

describe('FilesController', () => {
  let controller: FilesController;
  const service = { upload: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [{ provide: FilesService, useValue: service }],
    }).compile();

    controller = module.get(FilesController);
  });

  it('health returns OK', () => {
    expect(controller.getHealth()).toBe('OK');
  });

  it('delegates upload to service', async () => {
    const data = {
      originalName: 'a.png',
      mimetype: 'image/png',
      size: 1,
      bufferBase64: 'YQ==',
    };
    service.upload.mockResolvedValue({ id: '1' });

    await expect(controller.upload(data)).resolves.toEqual({ id: '1' });
    expect(service.upload).toHaveBeenCalledWith(data);
  });
});
