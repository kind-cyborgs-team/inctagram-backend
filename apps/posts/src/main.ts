import { NestFactory } from '@nestjs/core';

import { PostsModule } from './posts.module';

async function bootstrap() {
  const app = await NestFactory.create(PostsModule);
  const port = process.env.POSTS_PORT ?? 3002;
  await app.listen(port);

  console.log(`Posts service is running on http://localhost:${port}`);
}

void bootstrap();
