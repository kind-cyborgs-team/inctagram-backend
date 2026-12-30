import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import cookieParser from 'cookie-parser';

import { CoreConfig, configureSwagger } from '@app/common/core';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const coreConfig = app.get(CoreConfig);
  app.setGlobalPrefix(coreConfig.apiGlobalPrefix);
  app.set('trust proxy', 1);
  app.use(cookieParser());
  const allowedOrigins = [
    coreConfig.frontendUrl,
    'https://dev.realtproperties.uk:3000',
  ];

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });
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
