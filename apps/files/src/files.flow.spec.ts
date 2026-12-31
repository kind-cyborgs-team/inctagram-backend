import { INestApplication, INestMicroservice } from '@nestjs/common';
import {
  ClientsModule,
  MicroserviceOptions,
  Transport,
} from '@nestjs/microservices';
import { Test } from '@nestjs/testing';

import { Server } from 'http';
import request from 'supertest';

import { RpcExceptionsFilter } from '@app/common/exceptions/rpc-exception.filter';
import { MAX_FILE_SIZE } from '@app/common/messaging/files.patterns';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';
import { DatabaseService } from '@app/database';

import { FilesController } from '../../api-gateway/src/files/files.controller';
import { FilesModule } from './files.module';
import { S3Service } from './s3.service';

// Полный путь HTTP → TCP → files. Замоканы только хранилище и БД.
describe('Files upload flow', () => {
  const tcp = { host: '127.0.0.1', port: 3999 };
  const database = { file: { create: jest.fn() } };
  const s3 = { upload: jest.fn(), delete: jest.fn() };

  let microservice: INestMicroservice;
  let app: INestApplication;

  beforeAll(async () => {
    const filesModule = await Test.createTestingModule({
      imports: [FilesModule],
    })
      .overrideProvider(DatabaseService)
      .useValue(database)
      .overrideProvider(S3Service)
      .useValue(s3)
      .compile();

    microservice = filesModule.createNestMicroservice<MicroserviceOptions>({
      transport: Transport.TCP,
      options: tcp,
    });
    microservice.useGlobalFilters(new RpcExceptionsFilter());
    await microservice.listen();

    const gatewayModule = await Test.createTestingModule({
      imports: [
        ClientsModule.register([
          { name: FILES_SERVICE, transport: Transport.TCP, options: tcp },
        ]),
      ],
      controllers: [FilesController],
    }).compile();

    app = gatewayModule.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await microservice?.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    s3.upload.mockResolvedValue({ bucket: 'b', url: 'http://cdn.test/a' });
    s3.delete.mockResolvedValue(undefined);
    database.file.create.mockImplementation(({ data }: { data: object }) =>
      Promise.resolve({ id: '1', ...data }),
    );
  });

  const upload = (body: Buffer, contentType = 'image/jpeg') =>
    request(app.getHttpServer() as Server)
      .post('/files/upload')
      .attach('file', body, { filename: 'photo.jpg', contentType });

  it('stores the same bytes and saves metadata', async () => {
    const body = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x80]);

    const response = await upload(body).expect(201);

    expect(response.body).toMatchObject({
      id: '1',
      url: 'http://cdn.test/a',
      originalName: 'photo.jpg',
      size: body.length,
    });
    expect(s3.upload).toHaveBeenCalledWith(
      expect.stringMatching(/^uploads\/.+\.jpg$/),
      body,
      'image/jpeg',
    );
    expect(database.file.create).toHaveBeenCalledTimes(1);
  });

  it('passes a file of exactly the max size through TCP', async () => {
    await upload(Buffer.alloc(MAX_FILE_SIZE, 1)).expect(201);
  });

  it('rejects a file over the limit', async () => {
    await upload(Buffer.alloc(MAX_FILE_SIZE + 1, 1)).expect(413);
    expect(s3.upload).not.toHaveBeenCalled();
  });

  it('rejects a wrong type', async () => {
    await upload(Buffer.from('a'), 'application/pdf').expect(400);
    expect(s3.upload).not.toHaveBeenCalled();
  });

  it('removes the object when the database fails', async () => {
    database.file.create.mockRejectedValue(new Error('db'));

    await upload(Buffer.from('a')).expect(500);
    expect(s3.delete).toHaveBeenCalledTimes(1);
  });
});
