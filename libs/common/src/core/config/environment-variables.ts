import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

import { Environments } from './environment';

export class EnvironmentVariables {
  @IsEnum(Environments)
  NODE_ENV: Environments = Environments.DEVELOPMENT;

  @IsOptional()
  @IsString()
  DATABASE_URL?: string;

  @IsOptional()
  @IsString()
  DIRECT_URL?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  API_GATEWAY_PORT?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  USERS_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  USERS_HOST?: string;
  @IsOptional()
  @IsInt()
  @Min(1)
  POSTS_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  POSTS_HOST?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  FILES_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  FILES_HOST?: string;
}

export const validateEnvironment = (
  config: Record<string, unknown>,
): EnvironmentVariables => {
  const rawNodeEnv = config.NODE_ENV;
  if (rawNodeEnv !== undefined && rawNodeEnv !== null) {
    if (typeof rawNodeEnv !== 'string') {
      throw new Error(
        `Invalid NODE_ENV: expected a string, received ${typeof rawNodeEnv}`,
      );
    }
  }

  const normalizedConfig = {
    ...config,
    NODE_ENV:
      typeof rawNodeEnv === 'string'
        ? rawNodeEnv.trim().toLowerCase()
        : Environments.DEVELOPMENT,
  };

  const validatedConfig = plainToInstance(
    EnvironmentVariables,
    normalizedConfig,
    {
      enableImplicitConversion: true,
    },
  );

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const messages = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join('\n');

    throw new Error(`Environment validation failed:\n${messages}`);
  }

  return validatedConfig;
};
