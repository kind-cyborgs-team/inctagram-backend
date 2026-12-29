import { INestApplication, INestMicroservice } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';

import request from 'supertest';
import { App } from 'supertest/types';

import { CoreConfig, createTcpMicroservice } from '@app/common/core';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

import { FilesModule } from '../../files/src/files.module';
import { AppModule } from '../src/app.module';

describe('API Gateway (e2e)', () => {
  let app: INestApplication<App>;
  let filesMicroservice: INestMicroservice;

  beforeAll(async () => {
    filesMicroservice = await createTcpMicroservice(
      FilesModule,
      'Files E2E',
      (config) => config.filesPort,
    );

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    const config = app.get(CoreConfig);
    app.setGlobalPrefix(config.apiGlobalPrefix);
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.get<ClientProxy>(FILES_SERVICE).close();
      await app.close();
    }

    if (filesMicroservice) {
      await filesMicroservice.close();
    }
  });

  it('GET /health should return gateway health', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect({ service: 'api-gateway', status: 'ok' });
  });

  it('GET /files/health should proxy request to Files microservice', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/files/health')
      .expect(200)
      .expect('OK');
  });
});
