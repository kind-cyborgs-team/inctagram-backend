import { Global, Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';

import { AllExceptionsFilter } from '../exceptions/all-exception.filter';
import { Environments } from './core.config';

const getEnvFilePath = (env: Environments): string[] => {
  const defaultEnvFiles = ['.development.env', '.env'];

  if (env === Environments.TESTING) {
    return ['.env.test', ...defaultEnvFiles];
  }

  return defaultEnvFiles;
};

const currentEnvironment = (process.env.NODE_ENV ??
  Environments.DEVELOPMENT) as Environments;

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: ![Environments.DEVELOPMENT, Environments.TESTING].includes(
        currentEnvironment,
      ),
      envFilePath: getEnvFilePath(currentEnvironment),
    }),
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          transform: true,
          whitelist: true,
          forbidNonWhitelisted: true,
        }),
    },
  ],
})
export class CoreModule {}
