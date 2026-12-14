import { createTcpMicroservice } from '@app/common/core';

import { UsersModule } from './users.module';

async function bootstrap() {
  await createTcpMicroservice(
    UsersModule,
    'Users',
    (config) => config.usersPort,
  );
}

bootstrap().catch((error: unknown) => {
  console.error('Failed to start Users microservice:', error);
  process.exit(1);
});
