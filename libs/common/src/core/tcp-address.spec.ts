import { ConfigService } from '@nestjs/config';

import {
  EnvironmentVariables,
  validateEnvironment,
} from './config/environment-variables';
import { CoreConfig } from './core.config';
import { TCP_LISTEN_HOST, resolveTcpClientHost } from './tcp-address';

function createConfig(
  values: Partial<Record<keyof EnvironmentVariables, string | undefined>>,
): CoreConfig {
  const configService = {
    get: (key: keyof EnvironmentVariables) => values[key],
  } as unknown as ConfigService<EnvironmentVariables, true>;

  return new CoreConfig(configService);
}

describe('TCP client hosts', () => {
  it('uses localhost when the client host is not set', () => {
    expect(resolveTcpClientHost(undefined, 'USERS_HOST')).toBe('127.0.0.1');
    expect(resolveTcpClientHost('   ', 'POSTS_HOST')).toBe('127.0.0.1');

    const config = createConfig({});

    expect(config.usersHost).toBe('127.0.0.1');
    expect(config.postsHost).toBe('127.0.0.1');
    expect(config.tcpListenHost).toBe(TCP_LISTEN_HOST);
  });

  it('keeps a real client host and a custom listen host', () => {
    const config = createConfig({
      USERS_HOST: 'users.internal',
      POSTS_HOST: '10.0.0.8',
      TCP_LISTEN_HOST: '127.0.0.1',
      JWT_ACCESS_SECRET: 'test_access_secret_123456',
      JWT_REFRESH_SECRET: 'test_refresh_secret_123456',
      FRONTEND_URL: 'http://localhost:5173',
    });

    expect(config.usersHost).toBe('users.internal');
    expect(config.postsHost).toBe('10.0.0.8');
    expect(config.tcpListenHost).toBe('127.0.0.1');
  });

  it('rejects a wildcard listen address as a client target', () => {
    expect(() => resolveTcpClientHost('0.0.0.0', 'USERS_HOST')).toThrow(
      /USERS_HOST="0\.0\.0\.0"/,
    );
    expect(() => resolveTcpClientHost('::', 'POSTS_HOST')).toThrow(
      /POSTS_HOST="::"/,
    );
    expect(() => createConfig({ USERS_HOST: '0.0.0.0' }).usersHost).toThrow(
      /USERS_HOST="0\.0\.0\.0"/,
    );

    expect(() =>
      validateEnvironment({
        USERS_HOST: '0.0.0.0',
        POSTS_HOST: 'posts.internal',
      }),
    ).toThrow(/USERS_HOST must be a hostname or IP/);

    const config = validateEnvironment({
      USERS_HOST: '127.0.0.1',
      POSTS_HOST: 'posts.internal',
      JWT_ACCESS_SECRET: 'test_access_secret_123456',
      JWT_REFRESH_SECRET: 'test_refresh_secret_123456',
      FRONTEND_URL: 'http://localhost:5173',
    });

    expect(config.USERS_HOST).toBe('127.0.0.1');
    expect(config.POSTS_HOST).toBe('posts.internal');
  });
});
