import { INestApplication, INestMicroservice } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';

import request from 'supertest';
import { App } from 'supertest/types';

import { CoreConfig, createTcpMicroservice } from '@app/common/core';
import {
  FILES_SERVICE,
  POSTS_SERVICE,
  USERS_SERVICE,
} from '@app/common/messaging/service-tokens';

import { FilesModule } from '../../files/src/files.module';
import { PostsModule } from '../../posts/src/posts.module';
import { UsersModule } from '../../users/src/users.module';
import { AppModule } from '../src/app.module';

describe('API Gateway (e2e)', () => {
  let app: INestApplication<App>;
  let usersMicroservice: INestMicroservice;
  let postsMicroservice: INestMicroservice;
  let filesMicroservice: INestMicroservice;

  beforeAll(async () => {
    usersMicroservice = await createTcpMicroservice(
      UsersModule,
      'Users E2E',
      (config) => config.usersPort,
    );

    postsMicroservice = await createTcpMicroservice(
      PostsModule,
      'Posts E2E',
      (config) => config.postsPort,
    );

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
      [USERS_SERVICE, POSTS_SERVICE, FILES_SERVICE].forEach((token) => {
        app.get<ClientProxy>(token).close();
      });

      await app.close();
    }

    await Promise.all([
      usersMicroservice?.close(),
      postsMicroservice?.close(),
      filesMicroservice?.close(),
    ]);
  });

  it('GET /health should return gateway health', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect({
        service: 'api-gateway',
        status: 'ok',
      });
  });

  it('GET /files/health should proxy request to Files microservice', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/files/health')
      .expect(200)
      .expect('OK');
  });
});
