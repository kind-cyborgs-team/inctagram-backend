import { NestFactory } from '@nestjs/core';

import { CoreConfig } from '@app/common/core';

import { PostsModule } from './posts.module';

async function bootstrap() {
  const app = await NestFactory.create(PostsModule);
  app.setGlobalPrefix('api');
  const coreConfig = app.get(CoreConfig);

  await app.listen(coreConfig.postsPort, '0.0.0.0');

  console.log(
    `Posts service is running on http://localhost:${coreConfig.postsPort}`,
  );
  console.log({
    environment: coreConfig.nodeEnv,
    isTest: coreConfig.isTest,
    isProduction: coreConfig.isProduction,
    port: coreConfig.postsPort,
  });
}

void bootstrap();
