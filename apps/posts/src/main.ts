import { NestFactory } from '@nestjs/core';

import { CoreConfig } from '@app/common/core';

import { PostsModule } from './posts.module';

async function bootstrap() {
  const app = await NestFactory.create(PostsModule);
  const coreConfig = app.get(CoreConfig);
  app.setGlobalPrefix(coreConfig.apiGlobalPrefix);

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
