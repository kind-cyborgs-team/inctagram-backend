import { Global, Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';

import { AllExceptionsFilter } from '../exceptions/all-exception.filter';
import { Environments, configuration } from './core.config';

const getEnvFilePath = (env: Environments): string[] => {
  const defaultEnvFilePath = ['.development.env', '.env'];

  if (env === Environments.TEST) {
    return ['.env.test', ...defaultEnvFilePath];
  }

  return defaultEnvFilePath;
};

const currentEnvironment = (process.env.NODE_ENV ??
  Environments.DEVELOPMENT) as Environments;

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      ignoreEnvFile: ![Environments.DEVELOPMENT, Environments.TEST].includes(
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
