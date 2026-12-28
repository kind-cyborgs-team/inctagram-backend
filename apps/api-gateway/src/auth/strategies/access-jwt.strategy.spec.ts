import { CoreConfig } from '@app/common/core';
import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';

import { AccessJwtStrategy } from './access-jwt.strategy';

describe('AccessJwtStrategy', () => {
  let strategy: AccessJwtStrategy;
  const mockConfig = {
    jwtAccessSecret: 'access-secret',
  } as CoreConfig;

  beforeEach(() => {
    strategy = new AccessJwtStrategy(mockConfig);
  });

  describe('validate', () => {
    it('should return user from payload', () => {
      const payload = { userId: 'user-123' };
      const expectedUser: AuthenticatedUser = { userId: 'user-123' };

      expect(strategy.validate(payload)).toEqual(expectedUser);
    });
  });
});
