import { Transform, plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateBy,
  ValidationArguments,
  validateSync,
} from 'class-validator';

import { isListenOnlyHost } from '../tcp-address';
import { Environments } from './environment';

function IsTcpClientHost(): PropertyDecorator {
  return ValidateBy({
    name: 'isTcpClientHost',
    validator: {
      validate: (value: unknown): boolean =>
        typeof value === 'string' && !isListenOnlyHost(value),
      defaultMessage: (args: ValidationArguments): string =>
        `${args.property} must be a hostname or IP of the microservice. 0.0.0.0 only tells the server to listen on all interfaces; a client that uses it connects to itself. Use 127.0.0.1 on the same machine, or the service hostname otherwise.`,
    },
  });
}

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
  @Max(65535)
  API_GATEWAY_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  TCP_LISTEN_HOST?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  USERS_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @IsTcpClientHost()
  USERS_HOST?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  POSTS_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @IsTcpClientHost()
  POSTS_HOST?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  FILES_PORT?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @IsTcpClientHost()
  FILES_HOST?: string;

  @IsString()
  @MinLength(16)
  JWT_ACCESS_SECRET?: string;

  @IsString()
  @MinLength(16)
  JWT_REFRESH_SECRET?: string;

  @IsString()
  @IsNotEmpty()
  FRONTEND_URL?: string;

  @IsOptional()
  @IsString()
  SMTP_HOST?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  SMTP_PORT?: number;

  @IsOptional()
  @IsString()
  SMTP_USER?: string;

  @IsOptional()
  @IsString()
  SMTP_PASS?: string;

  @IsOptional()
  @IsString()
  MAIL_FROM?: string;
  @IsOptional()
  @IsString()
  S3_REGION?: string;

  @IsOptional()
  @IsString()
  S3_ACCESS_KEY_ID?: string;

  @IsOptional()
  @IsString()
  S3_SECRET_ACCESS_KEY?: string;

  @IsOptional()
  @IsString()
  S3_BUCKET?: string;

  @IsOptional()
  @IsString()
  S3_ENDPOINT?: string;

  @IsOptional()
  @IsString()
  S3_PUBLIC_URL?: string;

  @IsOptional()
  @IsString()
  GITHUB_CLIENT_ID?: string;

  @IsOptional()
  @IsString()
  GITHUB_CLIENT_SECRET?: string;

  @IsOptional()
  @IsString()
  GITHUB_CALLBACK_URL?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_ID?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_SECRET?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CALLBACK_URL?: string;

  @IsOptional()
  @IsString()
  RECAPTCHA_SECRET?: string;

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  S3_FORCE_PATH_STYLE?: boolean;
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
