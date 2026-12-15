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
import { AppModule } from './../src/app.module';

jest.setTimeout(30000);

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
    // Клиенты шлюза сами не закрываются вместе с приложением и держат TCP-сокеты.
    await Promise.all(
      [USERS_SERVICE, POSTS_SERVICE, FILES_SERVICE].map(async (token) => {
        await app.get<ClientProxy>(token).close();
      }),
    );

    await app.close();
    await usersMicroservice.close();
    await postsMicroservice.close();
    await filesMicroservice.close();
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

  it('GET /users should proxy request to Users microservice', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/users')
      .expect(200)
      .expect((response) => {
        expect(Array.isArray(response.body)).toBe(true);
      });
  });

  it('GET /files/health should proxy request to Files microservice', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/files/health')
      .expect(200)
      .expect('OK');
  });

  it('GET /posts should proxy request to Posts microservice', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/posts')
      .expect(200)
      .expect((response) => {
        expect(Array.isArray(response.body)).toBe(true);
      });
  });

  const nonExistentId = '00000000-0000-4000-8000-000000000000';

  it('GET /users/:id should return 404 when user does not exist', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/users/${nonExistentId}`)
      .expect(404);
  });

  it('GET /posts/:id should return 404 when post does not exist', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/posts/${nonExistentId}`)
      .expect(404);
  });
});
