import { NestFactory } from '@nestjs/core';

import { CoreConfig, configureSwagger } from '@app/common/core';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const coreConfig = app.get(CoreConfig);
  app.setGlobalPrefix(coreConfig.apiGlobalPrefix);

  configureSwagger(app);

  await app.listen(coreConfig.apiGatewayPort, '0.0.0.0');

  console.log(
    `API Gateway is running on http://localhost:${coreConfig.apiGatewayPort}`,
  );
  console.log({
    environment: coreConfig.nodeEnv,
    isTest: coreConfig.isTest,
    isProduction: coreConfig.isProduction,
    port: coreConfig.apiGatewayPort,
  });
}

void bootstrap();
