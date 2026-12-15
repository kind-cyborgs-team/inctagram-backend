import { INestMicroservice } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';

import { firstValueFrom } from 'rxjs';

import {
  CoreConfig,
  CoreConfigModule,
  createTcpMicroservice,
} from '@app/common/core';
import { FILES_PATTERNS } from '@app/common/messaging/files.patterns';

import { FilesModule } from '../src/files.module';

jest.setTimeout(30000);

describe('Files (e2e)', () => {
  let microservice: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const configApp =
      await NestFactory.createApplicationContext(CoreConfigModule);
    const config = configApp.get(CoreConfig);
    const port = config.filesPort;

    await configApp.close();

    microservice = await createTcpMicroservice(
      FilesModule,
      'Files E2E',
      (coreConfig) => coreConfig.filesPort,
    );

    client = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: '127.0.0.1',
        port,
      },
    });

    await client.connect();
  });

  afterAll(async () => {
    await client?.close();
    await microservice?.close();
  });

  it('health pattern should return OK', async () => {
    await expect(
      firstValueFrom(client.send(FILES_PATTERNS.HEALTH, {})),
    ).resolves.toBe('OK');
  });
});
