export enum Environments {
  DEVELOPMENT = 'development',
  TEST = 'test',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

export const getCurrentEnvironment = (): Environments => {
  const environment = process.env.NODE_ENV?.toLowerCase();

  if (
    environment &&
    Object.values(Environments).includes(environment as Environments)
  ) {
    return environment as Environments;
  }

  return Environments.DEVELOPMENT;
};

export const getEnvFilePaths = (): string[] => {
  const environment = getCurrentEnvironment();

  if (environment === Environments.TEST) {
    return ['.env.test.local', '.env.test', '.env'];
  }

  if (environment === Environments.PRODUCTION) {
    return ['.env.production.local', '.env'];
  }

  return [`.env.${environment}.local`, '.env'];
};
