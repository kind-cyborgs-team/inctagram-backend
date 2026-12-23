import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Environments } from './config/environment';
import { EnvironmentVariables } from './config/environment-variables';
import { TCP_LISTEN_HOST, resolveTcpClientHost } from './tcp-address';

@Injectable()
export class CoreConfig {
  constructor(
    private readonly configService: ConfigService<EnvironmentVariables, true>,
  ) {}

  get nodeEnv(): Environments {
    return this.configService.get('NODE_ENV', {
      infer: true,
    });
  }

  get isDevelopment(): boolean {
    return this.nodeEnv === Environments.DEVELOPMENT;
  }

  get isTest(): boolean {
    return this.nodeEnv === Environments.TEST;
  }

  get isStaging(): boolean {
    return this.nodeEnv === Environments.STAGING;
  }

  get isProduction(): boolean {
    return this.nodeEnv === Environments.PRODUCTION;
  }

  get databaseUrl(): string | undefined {
    return this.configService.get('DATABASE_URL', {
      infer: true,
    });
  }

  get directUrl(): string | undefined {
    return this.configService.get('DIRECT_URL', {
      infer: true,
    });
  }

  get apiGlobalPrefix(): string {
    return 'api/v1';
  }

  get apiGatewayPort(): number {
    return (
      this.configService.get('API_GATEWAY_PORT', {
        infer: true,
      }) ?? 3000
    );
  }

  get usersPort(): number {
    return (
      this.configService.get('USERS_PORT', {
        infer: true,
      }) ?? 3001
    );
  }

  get tcpListenHost(): string {
    const host = this.configService
      .get('TCP_LISTEN_HOST', {
        infer: true,
      })
      ?.trim();

    return host || TCP_LISTEN_HOST;
  }

  get usersHost(): string {
    return resolveTcpClientHost(
      this.configService.get('USERS_HOST', {
        infer: true,
      }),
      'USERS_HOST',
    );
  }

  get postsPort(): number {
    return (
      this.configService.get('POSTS_PORT', {
        infer: true,
      }) ?? 3002
    );
  }

  get postsHost(): string {
    return resolveTcpClientHost(
      this.configService.get('POSTS_HOST', {
        infer: true,
      }),
      'POSTS_HOST',
    );
  }

  get filesPort(): number {
    return (
      this.configService.get('FILES_PORT', {
        infer: true,
      }) ?? 3003
    );
  }

  get filesHost(): string {
    return resolveTcpClientHost(
      this.configService.get('FILES_HOST', {
        infer: true,
      }),
      'FILES_HOST',
    );
  }

  get s3Region(): string {
    return (
      this.configService.get('S3_REGION', {
        infer: true,
      }) ?? 'us-east-1'
    );
  }

  get s3AccessKeyId(): string {
    return (
      this.configService.get('S3_ACCESS_KEY_ID', {
        infer: true,
      }) ?? ''
    );
  }

  get s3SecretAccessKey(): string {
    return (
      this.configService.get('S3_SECRET_ACCESS_KEY', {
        infer: true,
      }) ?? ''
    );
  }

  get s3Bucket(): string {
    return (
      this.configService.get('S3_BUCKET', {
        infer: true,
      }) ?? ''
    );
  }

  get s3Endpoint(): string | undefined {
    return this.configService.get('S3_ENDPOINT', {
      infer: true,
    });
  }

  get s3ForcePathStyle(): boolean {
    return (
      this.configService.get('S3_FORCE_PATH_STYLE', {
        infer: true,
      }) ?? false
    );
  }

  get s3PublicUrl(): string {
    return this.configService.get('S3_PUBLIC_URL', { infer: true }) ?? '';
  }
}
