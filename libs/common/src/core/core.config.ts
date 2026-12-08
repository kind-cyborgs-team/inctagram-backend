import { registerAs } from '@nestjs/config';

export enum Environments {
  DEVELOPMENT = 'development',
  TESTING = 'testing',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

export const configuration = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? Environments.DEVELOPMENT,

  port: Number(process.env.PORT ?? 3000),

  isProduction: process.env.NODE_ENV === Environments.PRODUCTION,
}));
