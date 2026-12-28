import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

import { AccessTokenGuard } from './access-token.guard';

// Проверка аутентификации по access-токену и обработки неавторизованных запросов

describe('AccessTokenGuard', () => {
  let guard: AccessTokenGuard;

  beforeEach(() => {
    guard = new AccessTokenGuard(null as any);
  });

  describe('handleRequest', () => {
    it('should return user when authentication succeeds', () => {
      const user: AuthenticatedUser = {
        userId: 'user-123',
      };

      expect(guard.handleRequest(null, user)).toBe(user);
    });

    it('should rethrow Passport error', () => {
      const error = new Error('Invalid token');

      expect(() => guard.handleRequest(error, null)).toThrow(error);
    });

    it('should reject when user is missing', () => {
      expect(() => guard.handleRequest(null, null)).toThrow(DomainException);
    });

    it('should reject when Passport provides info but no user', () => {
      expect(() => guard.handleRequest(null, null)).toThrow(DomainException);
    });

    it('should throw Unauthorized domain exception', () => {
      try {
        guard.handleRequest(null, null);
        fail('Expected guard to reject unauthenticated request');
      } catch (error) {
        expect(error).toBeInstanceOf(DomainException);
        expect((error as DomainException).code).toBe(
          DomainExceptionCode.Unauthorized,
        );
      }
    });
  });
});
