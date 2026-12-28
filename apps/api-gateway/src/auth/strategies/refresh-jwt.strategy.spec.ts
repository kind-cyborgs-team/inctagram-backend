import { CoreConfig } from '@app/common/core';
import type {
  AuthenticatedUser,
  RefreshJwtValidateResult,
} from '@app/common/dto/auth/auth.payloads';

import { RefreshJwtStrategy } from './refresh-jwt.strategy';

describe('RefreshJwtStrategy', () => {
  let strategy: RefreshJwtStrategy;
  const mockConfig = {
    jwtRefreshSecret: 'refresh-secret',
  } as CoreConfig;

  beforeEach(() => {
    strategy = new RefreshJwtStrategy(mockConfig);
  });

  describe('validate', () => {
    it('should return user and payload from payload', () => {
      const user: AuthenticatedUser = { userId: 'user-123' };
      const expectedResult: RefreshJwtValidateResult = {
        user,
        payload: user,
      };

      expect(strategy.validate(user)).toEqual(expectedResult);
    });
  });
});
