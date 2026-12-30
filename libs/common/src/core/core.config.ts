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

  get jwtAccessSecret(): string {
    return this.configService.get('JWT_ACCESS_SECRET', { infer: true });
  }

  get jwtRefreshSecret(): string {
    return this.configService.get('JWT_REFRESH_SECRET', { infer: true });
  }

  get frontendUrl(): string {
    return this.configService.get('FRONTEND_URL', { infer: true });
  }

  get useSecureCookies(): boolean {
    return this.isProduction || this.isStaging;
  }

  get smtpHost(): string | undefined {
    return this.configService.get('SMTP_HOST', { infer: true });
  }

  get smtpPort(): number {
    return this.configService.get('SMTP_PORT', { infer: true }) ?? 587;
  }

  get smtpUser(): string | undefined {
    return this.configService.get('SMTP_USER', { infer: true });
  }

  get smtpPass(): string | undefined {
    return this.configService.get('SMTP_PASS', { infer: true });
  }

  get mailFrom(): string {
    return (
      this.configService.get('MAIL_FROM', { infer: true }) ??
      'Inctagram <no-reply@inctagram.local>'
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

  get githubClientId(): string | undefined {
    return this.configService.get('GITHUB_CLIENT_ID', { infer: true });
  }

  get githubClientSecret(): string | undefined {
    return this.configService.get('GITHUB_CLIENT_SECRET', { infer: true });
  }

  get githubCallbackUrl(): string | undefined {
    return this.configService.get('GITHUB_CALLBACK_URL', { infer: true });
  }

  get googleClientId(): string | undefined {
    return this.configService.get('GOOGLE_CLIENT_ID', { infer: true });
  }

  get googleClientSecret(): string | undefined {
    return this.configService.get('GOOGLE_CLIENT_SECRET', { infer: true });
  }

  get googleCallbackUrl(): string | undefined {
    return this.configService.get('GOOGLE_CALLBACK_URL', { infer: true });
  }

  get recaptchaSecret(): string | undefined {
    return this.configService.get('RECAPTCHA_SECRET', { infer: true });
  }
}
