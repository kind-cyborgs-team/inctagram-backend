import { createTcpMicroservice } from '@app/common/core';

import { PostsModule } from './posts.module';

async function bootstrap() {
  await createTcpMicroservice(
    PostsModule,
    'Posts',
    (config) => config.postsPort,
  );
}

bootstrap().catch((error: unknown) => {
  console.error('Failed to start Users microservice:', error);
  process.exit(1);
});
