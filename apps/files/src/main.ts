import { createTcpMicroservice } from '@app/common/core';

import { FilesModule } from './files.module';

async function bootstrap() {
  await createTcpMicroservice(
    FilesModule,
    'Files',
    (config) => config.filesPort,
  );
}

bootstrap().catch((error: unknown) => {
  console.error('Failed to start Files microservice:', error);
  process.exit(1);
});
