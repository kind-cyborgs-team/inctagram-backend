import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

import { AccessTokenGuard } from './access-token.guard';

describe('AccessTokenGuard', () => {
  let guard: AccessTokenGuard;

  beforeEach(() => {
    guard = new AccessTokenGuard(null as any);
  });

  describe('handleRequest', () => {
    it('should return user if no error and user is present', () => {
      const user = { userId: 'user-123' } as AuthenticatedUser;
      const result = guard.handleRequest(null, user, null);
      expect(result).toBe(user);
    });

    it('should rethrow the error if one is present', () => {
      const error = new Error('error');
      expect(() => guard.handleRequest(error, null, null)).toThrow(error);
    });

    it('should throw DomainException if user is not present', () => {
      expect(() => guard.handleRequest(null, null, null)).toThrow(
        DomainException,
      );
      try {
        guard.handleRequest(null, null, null);
      } catch (e) {
        if (!(e instanceof DomainException)) {
          throw e;
        }
        expect(e.code).toBe(DomainExceptionCode.Unauthorized);
        expect(e.message).toBe('Unauthorized');
      }
    });
  });
});
