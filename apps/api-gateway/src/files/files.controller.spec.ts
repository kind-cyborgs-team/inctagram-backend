import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { of } from 'rxjs';

import { FILES_PATTERNS } from '@app/common/messaging/files.patterns';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

import { FilesController } from './files.controller';

describe('FilesController (gateway)', () => {
  let controller: FilesController;
  const client = { send: jest.fn() };

  const file = {
    originalname: 'test.png',
    mimetype: 'image/png',
    size: 4,
    buffer: Buffer.from('test'),
  } as Express.Multer.File;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [{ provide: FILES_SERVICE, useValue: client }],
    }).compile();

    controller = module.get(FilesController);
  });

  it('sends file to files service', async () => {
    client.send.mockReturnValue(of({ id: '1' }));

    await expect(controller.uploadFile(file)).resolves.toEqual({ id: '1' });
    expect(client.send).toHaveBeenCalledWith(FILES_PATTERNS.UPLOAD, {
      originalName: 'test.png',
      mimetype: 'image/png',
      size: 4,
      bufferBase64: file.buffer.toString('base64'),
    });
  });

  it('rejects missing file', () => {
    expect(() =>
      controller.uploadFile(undefined as unknown as Express.Multer.File),
    ).toThrow(BadRequestException);
  });

  it('rejects invalid type', () => {
    expect(() =>
      controller.uploadFile({ ...file, mimetype: 'application/pdf' }),
    ).toThrow(BadRequestException);
  });
});
