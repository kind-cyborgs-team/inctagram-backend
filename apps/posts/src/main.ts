<<<<<<< HEAD
import { NestFactory } from '@nestjs/core';

import { CoreConfig } from '@app/common/core';
=======
import { createTcpMicroservice } from '@app/common/core';
>>>>>>> origin/develop

import { PostsModule } from './posts.module';

async function bootstrap() {
<<<<<<< HEAD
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
=======
  await createTcpMicroservice(
    PostsModule,
    'Posts',
    (config) => config.postsPort,
  );
}

bootstrap().catch((error: unknown) => {
  console.error('Failed to start Posts microservice:', error);
  process.exit(1);
});
>>>>>>> origin/develop
