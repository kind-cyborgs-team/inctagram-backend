import { INestApplication, INestMicroservice } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';

import request, { type Test as PendingRequest, type Response } from 'supertest';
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

jest.setTimeout(120000);

// Удалённая база закрывает простаивающий сокет, и запрос приходит как 500 или 503.
// Повтор остаётся в тесте: сервис выполняет один вызов Prisma.
const TRANSIENT_STATUSES = new Set([500, 503]);
const REQUEST_ATTEMPTS = 3;
// Пул закрывает простаивающий сокет через секунду. Без паузы повтор
// забирает второй уже мёртвый клиент.
const RETRY_DELAY_MS = 1_500;

async function requestWithRetry(
  send: () => PendingRequest,
  status: number,
): Promise<Response> {
  let response: Response | undefined;

  for (let attempt = 1; attempt <= REQUEST_ATTEMPTS; attempt += 1) {
    response = await send();

    if (
      response.status === status ||
      !TRANSIENT_STATUSES.has(response.status)
    ) {
      break;
    }

    if (attempt < REQUEST_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }

  if (!response) {
    throw new Error('Request was not sent');
  }

  expect(response.status).toBe(status);

  return response;
}

const nonExistentId = '00000000-0000-4000-8000-000000000000';

type ErrorBody = {
  errorsMessages: unknown[];
};

type UserBody = {
  id: string;
  login: string;
};

type PostBody = {
  id: string;
  title: string;
  content: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readErrorBody(value: unknown): ErrorBody {
  if (!isRecord(value) || !Array.isArray(value.errorsMessages)) {
    throw new Error('Expected an error response body');
  }

  return { errorsMessages: value.errorsMessages };
}

function readUserBody(value: unknown): UserBody {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.login !== 'string'
  ) {
    throw new Error('Expected a user response body');
  }

  return { id: value.id, login: value.login };
}

function readPostBody(value: unknown): PostBody {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    !(typeof value.content === 'string' || value.content === null)
  ) {
    throw new Error('Expected a post response body');
  }

  return {
    id: value.id,
    title: value.title,
    content: value.content,
  };
}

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
    const response = await requestWithRetry(
      () => request(app.getHttpServer()).get('/api/v1/users'),
      200,
    );

    expect(Array.isArray(response.body)).toBe(true);
  });

  it('GET /files/health should proxy request to Files microservice', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/files/health')
      .expect(200)
      .expect('OK');
  });

  it('GET /posts should proxy request to Posts microservice', async () => {
    const response = await requestWithRetry(
      () => request(app.getHttpServer()).get('/api/v1/posts'),
      200,
    );

    expect(Array.isArray(response.body)).toBe(true);
  });

  it('GET /users/:id should return 404 when user does not exist', async () => {
    await requestWithRetry(
      () => request(app.getHttpServer()).get(`/api/v1/users/${nonExistentId}`),
      404,
    );
  });

  it('GET /posts/:id should return 404 when post does not exist', async () => {
    await requestWithRetry(
      () => request(app.getHttpServer()).get(`/api/v1/posts/${nonExistentId}`),
      404,
    );
  });

  it('GET /users/:id should return 400 for an invalid id', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/users/not-a-uuid')
      .expect(400);
  });

  it('POST /users should return 400 for an empty body', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/users')
      .send({})
      .expect(400)
      .expect((response) => {
        const body = readErrorBody(response.body);

        expect(body.errorsMessages.length).toBeGreaterThan(0);
      });
  });

  it('creates, updates and deletes a user through the gateway', async () => {
    const login = `user-${Date.now()}`;
    let userId: string | undefined;

    try {
      const created = await requestWithRetry(
        () =>
          request(app.getHttpServer()).post('/api/v1/users').send({ login }),
        201,
      );

      const createdUser = readUserBody(created.body);
      userId = createdUser.id;
      expect(createdUser.login).toBe(login);

      const fetched = await requestWithRetry(
        () => request(app.getHttpServer()).get(`/api/v1/users/${userId}`),
        200,
      );

      expect(readUserBody(fetched.body).login).toBe(login);

      const nextLogin = `${login}-updated`;

      const updated = await requestWithRetry(
        () =>
          request(app.getHttpServer())
            .put(`/api/v1/users/${userId}`)
            .send({ login: nextLogin }),
        200,
      );

      expect(readUserBody(updated.body).login).toBe(nextLogin);

      await request(app.getHttpServer())
        .put(`/api/v1/users/${userId}`)
        .send({ login: nextLogin, extra: true })
        .expect(400);

      // Уникальный login Prisma отдаёт как ошибку запроса, фильтр превращает её в 500.
      await requestWithRetry(
        () =>
          request(app.getHttpServer())
            .post('/api/v1/users')
            .send({ login: nextLogin }),
        500,
      );

      await requestWithRetry(
        () => request(app.getHttpServer()).delete(`/api/v1/users/${userId}`),
        200,
      );

      await requestWithRetry(
        () => request(app.getHttpServer()).get(`/api/v1/users/${userId}`),
        404,
      );

      userId = undefined;
    } finally {
      if (userId) {
        await request(app.getHttpServer()).delete(`/api/v1/users/${userId}`);
      }
    }
  });

  it('creates, updates and deletes a post through the gateway', async () => {
    const login = `author-${Date.now()}`;
    let userId: string | undefined;

    try {
      const author = await requestWithRetry(
        () =>
          request(app.getHttpServer()).post('/api/v1/users').send({ login }),
        201,
      );

      userId = readUserBody(author.body).id;

      const created = await requestWithRetry(
        () =>
          request(app.getHttpServer()).post('/api/v1/posts').send({
            title: 'Hello',
            content: 'First post',
            userId,
          }),
        201,
      );

      const createdPost = readPostBody(created.body);
      const postId = createdPost.id;
      expect(createdPost.title).toBe('Hello');

      const fetched = await requestWithRetry(
        () => request(app.getHttpServer()).get(`/api/v1/posts/${postId}`),
        200,
      );

      expect(readPostBody(fetched.body).title).toBe('Hello');

      const updated = await requestWithRetry(
        () =>
          request(app.getHttpServer())
            .put(`/api/v1/posts/${postId}`)
            .send({ title: 'Updated', content: null }),
        200,
      );
      const updatedPost = readPostBody(updated.body);

      expect(updatedPost.title).toBe('Updated');
      expect(updatedPost.content).toBeNull();

      // Нет автора: Prisma нарушает внешний ключ и отдаёт ошибку запроса, фильтр отвечает 500.
      await requestWithRetry(
        () =>
          request(app.getHttpServer()).post('/api/v1/posts').send({
            title: 'Missing author',
            userId: nonExistentId,
          }),
        500,
      );

      await requestWithRetry(
        () => request(app.getHttpServer()).delete(`/api/v1/posts/${postId}`),
        200,
      );

      await requestWithRetry(
        () => request(app.getHttpServer()).get(`/api/v1/posts/${postId}`),
        404,
      );
    } finally {
      if (userId) {
        await request(app.getHttpServer()).delete(`/api/v1/users/${userId}`);
      }
    }
  });
});
