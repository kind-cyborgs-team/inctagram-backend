import type { ExecutionContext } from '@nestjs/common';

import type { RefreshJwtValidateResult } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

import { RefreshTokenGuard } from './refresh-token.guard';

describe('RefreshTokenGuard', () => {
  let guard: RefreshTokenGuard;
  let mockExecutionContext: ExecutionContext;
  let mockRequest: {
    user?: unknown;
    refreshTokenJWTPayload?: unknown;
  };

  beforeEach(() => {
    guard = new RefreshTokenGuard(null as any);
    mockRequest = {};
    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ExecutionContext;
  });

  describe('handleRequest', () => {
    it('should return user and set request properties if no error and result is present', () => {
      const user = { userId: 'user-123' };
      const payload = { userId: 'user-123' };
      const result: RefreshJwtValidateResult = {
        user,
        payload,
      };

      const returnedUser = guard.handleRequest(
        null,
        result,
        null,
        mockExecutionContext,
      );

      expect(returnedUser).toBe(user);
      expect(mockRequest.user).toBe(user);
      expect(mockRequest.refreshTokenJWTPayload).toBe(payload);
    });

    it('should rethrow the error if one is present', () => {
      const error = new Error('error');
      expect(() =>
        guard.handleRequest(error, null, null, mockExecutionContext),
      ).toThrow(error);
    });

    it('should throw DomainException if result is not present', () => {
      expect(() =>
        guard.handleRequest(null, null, null, mockExecutionContext),
      ).toThrow(DomainException);
      try {
        guard.handleRequest(null, null, null, mockExecutionContext);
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
