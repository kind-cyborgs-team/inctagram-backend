import type { ExecutionContext } from '@nestjs/common';

import type { RefreshJwtValidateResult } from '@app/common/dto/auth/auth.payloads';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

import { RefreshTokenGuard } from './refresh-token.guard';

// Проверка аутентификации по refresh-токену и заполнения контекста запроса

describe('RefreshTokenGuard', () => {
  let guard: RefreshTokenGuard;
  let mockRequest: {
    user?: unknown;
    refreshTokenJWTPayload?: unknown;
  };
  let mockExecutionContext: ExecutionContext;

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
    it('should return user and store refresh payload in request', () => {
      const user = {
        userId: 'user-123',
        deviceId: 'device-123',
      };

      const result: RefreshJwtValidateResult = {
        user,
        payload: user,
      };

      const returnedUser = guard.handleRequest(
        null,
        result,
        null,
        mockExecutionContext,
      );

      // Контроллеру необходимы оба значения:
      // user определяет пользователя, а исходная полезная нагрузка токена — его сессию
      expect(returnedUser).toBe(user);
      expect(mockRequest.user).toBe(user);
      expect(mockRequest.refreshTokenJWTPayload).toBe(user);
    });

    it('should rethrow Passport error', () => {
      const error = new Error('Invalid refresh token');

      expect(() =>
        guard.handleRequest(error, null, null, mockExecutionContext),
      ).toThrow(error);
    });

    it('should reject when refresh result is missing', () => {
      expect(() =>
        guard.handleRequest(null, null, null, mockExecutionContext),
      ).toThrow(DomainException);
    });

    it('should reject when Passport provides info but no result', () => {
      expect(() =>
        guard.handleRequest(
          null,
          null,
          { name: 'TokenExpiredError' },
          mockExecutionContext,
        ),
      ).toThrow(DomainException);
    });

    it('should throw Unauthorized domain exception', () => {
      try {
        guard.handleRequest(null, null, null, mockExecutionContext);
        fail('Expected guard to reject unauthenticated request');
      } catch (error) {
        expect(error).toBeInstanceOf(DomainException);
        expect((error as DomainException).code).toBe(
          DomainExceptionCode.Unauthorized,
        );
      }
    });

    it('should not mutate request when authentication fails', () => {
      expect(() =>
        guard.handleRequest(null, null, null, mockExecutionContext),
      ).toThrow();

      expect(mockRequest.user).toBeUndefined();
      expect(mockRequest.refreshTokenJWTPayload).toBeUndefined();
    });
  });
});
