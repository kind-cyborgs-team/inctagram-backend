import {
  INestMicroservice,
  Logger,
  Type,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  MicroserviceOptions,
  RpcException,
  Transport,
} from '@nestjs/microservices';

import { DomainExceptionCode, Extension, RpcErrorPayload } from '../exceptions';
import { RpcExceptionsFilter } from '../exceptions/rpc-exception.filter';
import { CoreConfigModule } from './config/core-config.module';
import { CoreConfig } from './core.config';

export async function createTcpMicroservice(
  module: Type<unknown>,
  serviceName: string,
  getPort: (config: CoreConfig) => number,
): Promise<INestMicroservice> {
  const logger = new Logger(serviceName);

  // Получаем конфигурацию до создания TCP-сервера.
  const configApp =
    await NestFactory.createApplicationContext(CoreConfigModule);

  const config = configApp.get(CoreConfig);
  const port = getPort(config);
  // Слушаем отдельно от адреса клиента: 0.0.0.0 принимает соединения,
  // а Gateway подключается к usersHost/postsHost.
  const host = config.tcpListenHost;

  await configApp.close();

  // Создаём TCP-сервер сразу на нужном порту.
  const microservice =
    await NestFactory.createMicroservice<MicroserviceOptions>(module, {
      transport: Transport.TCP,
      options: {
        host,
        port,
      },
    });

  microservice.useGlobalFilters(new RpcExceptionsFilter());

  microservice.useGlobalPipes(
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

  await microservice.listen();

  logger.log(`TCP microservice is listening on ${host}:${port}`);
  return microservice;
}
