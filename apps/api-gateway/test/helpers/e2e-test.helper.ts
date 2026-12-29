import {
  INestApplication,
  INestMicroservice,
  ValidationPipe,
} from '@nestjs/common';
import {
  ClientProxy,
  MicroserviceOptions,
  RpcException,
  Transport,
} from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';

import cookieParser from 'cookie-parser';
import { randomUUID } from 'crypto';
import request, { type Response } from 'supertest';
import { App } from 'supertest/types';

import { CoreConfig } from '@app/common/core';
import {
  DomainExceptionCode,
  Extension,
  RpcErrorPayload,
  RpcExceptionsFilter,
} from '@app/common/exceptions';
import { USERS_SERVICE } from '@app/common/messaging/service-tokens';
import { DatabaseService } from '@app/database';

import { MailService } from '../../../users/src/modules/mail/mail.service';
import { UsersModule } from '../../../users/src/users.module';
import { AppModule } from '../../src/app.module';
import {
  TestMailStore,
  createMailServiceMock,
  getAccessToken,
  getRefreshCookie,
} from './auth-test.helper';

export const API_PREFIX = '/api/v1';

export const TEST_PASSWORD = 'TestPassword123!';

export type TestUser = {
  email: string;
  userName: string;
  password: string;
};

export type E2eTestContext = {
  app: INestApplication<App>;
  database: DatabaseService;
  mailStore: TestMailStore;
  mailServiceMock: ReturnType<typeof createMailServiceMock>;
  close: () => Promise<void>;
};

export function createTestUser(): TestUser {
  const id = randomUUID().replace(/-/g, '').slice(0, 12);

  return {
    email: `e2e-${randomUUID()}@example.com`,
    userName: `e2e_${id}`,
    password: TEST_PASSWORD,
  };
}

export async function createE2eTestContext(): Promise<E2eTestContext> {
  if (process.env.NODE_ENV?.toLowerCase() !== 'test') {
    throw new Error('E2E tests must run with NODE_ENV=test');
  }

  const mailStore: TestMailStore = {
    confirmationCodes: new Map(),
    recoveryCodes: new Map(),
  };

  const mailServiceMock = createMailServiceMock(mailStore);

  let usersModuleFixture: TestingModule | undefined;
  let gatewayModuleFixture: TestingModule | undefined;
  let usersMicroservice: INestMicroservice | undefined;
  let app: INestApplication<App> | undefined;

  try {
    usersModuleFixture = await Test.createTestingModule({
      imports: [UsersModule],
    })
      .overrideProvider(MailService)
      .useValue(mailServiceMock)
      .compile();

    const usersConfig = usersModuleFixture.get(CoreConfig);
    const database = usersModuleFixture.get(DatabaseService);

    usersMicroservice =
      usersModuleFixture.createNestMicroservice<MicroserviceOptions>({
        transport: Transport.TCP,
        options: {
          host: usersConfig.tcpListenHost,
          port: usersConfig.usersPort,
        },
      });

    usersMicroservice.useGlobalFilters(new RpcExceptionsFilter());

    usersMicroservice.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errors) => {
          const errorsMessages = errors.flatMap((error) =>
            Object.values(error.constraints ?? {}).map(
              (message) => new Extension(message, error.property),
            ),
          );

          return new RpcException({
            type: 'DOMAIN_ERROR',
            code: DomainExceptionCode.ValidationError,
            errorsMessages,
          } satisfies RpcErrorPayload);
        },
      }),
    );

    await usersMicroservice.listen();

    gatewayModuleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    const gatewayConfig = gatewayModuleFixture.get(CoreConfig);

    app = gatewayModuleFixture.createNestApplication();

    app.setGlobalPrefix(gatewayConfig.apiGlobalPrefix);
    app.use(cookieParser());

    await app.init();

    const context: E2eTestContext = {
      app,
      database,
      mailStore,
      mailServiceMock,
      close: async () => {
        // Закрываем TCP-клиент Gateway до остановки Users.
        if (app && gatewayModuleFixture) {
          app.get<ClientProxy>(USERS_SERVICE).close();
          await app.close();
        }

        if (usersMicroservice) {
          await usersMicroservice.close();
        }

        await gatewayModuleFixture?.close();
        await usersModuleFixture?.close();
      },
    };

    return context;
  } catch (error) {
    if (app) {
      app.get<ClientProxy>(USERS_SERVICE).close();
      await app.close();
    }

    if (usersMicroservice) {
      await usersMicroservice.close();
    }

    await gatewayModuleFixture?.close();
    await usersModuleFixture?.close();

    throw error;
  }
}

export async function registerAndConfirmUser(
  context: E2eTestContext,
  user: TestUser,
): Promise<void> {
  await request(context.app.getHttpServer())
    .post(`${API_PREFIX}/auth/registration`)
    .send({
      userName: user.userName,
      email: user.email,
      password: user.password,
      agreeToTerms: true,
    })
    .expect(204);

  const confirmationCode = context.mailStore.confirmationCodes.get(user.email);

  if (!confirmationCode) {
    throw new Error(`Confirmation code was not captured for ${user.email}`);
  }

  await request(context.app.getHttpServer())
    .post(`${API_PREFIX}/auth/registration-confirmation`)
    .send({ confirmationCode })
    .expect(204);
}

export async function loginUser(
  context: E2eTestContext,
  user: TestUser,
  userAgent = 'E2E Test Browser',
): Promise<{
  response: Response;
  accessToken: string;
  refreshCookie: string;
}> {
  const response = await request(context.app.getHttpServer())
    .post(`${API_PREFIX}/auth/login`)
    .set('User-Agent', userAgent)
    .send({
      email: user.email,
      password: user.password,
    })
    .expect(200);

  return {
    response,
    accessToken: getAccessToken(response),
    refreshCookie: getRefreshCookie(response),
  };
}

export async function deleteTestUser(
  context: E2eTestContext,
  user: TestUser,
): Promise<void> {
  await context.database.user.deleteMany({
    where: { email: user.email },
  });

  context.mailStore.confirmationCodes.delete(user.email);
  context.mailStore.recoveryCodes.delete(user.email);
}
