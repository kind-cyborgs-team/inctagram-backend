import { registerAs } from '@nestjs/config';

export enum Environments {
  DEVELOPMENT = 'DEVELOPMENT',
  TEST = 'TEST',
  STAGING = 'STAGING',
  PRODUCTION = 'PRODUCTION',
}

export const configuration = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? Environments.DEVELOPMENT,

  port: Number(process.env.PORT ?? 3000),

  isProduction: process.env.NODE_ENV === Environments.PRODUCTION,
}));
