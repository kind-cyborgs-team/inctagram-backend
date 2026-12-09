import { NestFactory } from '@nestjs/core';

import { CoreConfig } from '@app/common/core';

import { UsersModule } from './users.module';

async function bootstrap() {
  const app = await NestFactory.create(UsersModule);
  app.setGlobalPrefix('api');
  const coreConfig = app.get(CoreConfig);

  await app.listen(coreConfig.usersPort, '0.0.0.0');

  console.log(
    `Users service is running on http://localhost:${coreConfig.usersPort}`,
  );
  console.log({
    environment: coreConfig.nodeEnv,
    isTest: coreConfig.isTest,
    isProduction: coreConfig.isProduction,
    port: coreConfig.usersPort,
  });
}

void bootstrap();
