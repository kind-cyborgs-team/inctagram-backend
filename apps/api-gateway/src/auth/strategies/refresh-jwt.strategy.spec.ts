import { CoreConfig } from '@app/common/core';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

import { RefreshJwtStrategy } from './refresh-jwt.strategy';

// Проверка сохранения данных пользователя и токена, необходимых для ротации refresh-токенов

describe('RefreshJwtStrategy', () => {
  let strategy: RefreshJwtStrategy;

  beforeEach(() => {
    const config = {
      jwtRefreshSecret: 'refresh-secret',
    } as CoreConfig;

    strategy = new RefreshJwtStrategy(config);
  });

  describe('validate', () => {
    it('should return user and payload for valid refresh payload', () => {
      const payload = {
        userId: 'user-123',
        deviceId: 'device-123',
      };

      expect(strategy.validate(payload)).toEqual({
        user: payload,
        payload,
      });
    });

    it('should reject null payload', () => {
      expect(() => strategy.validate(null)).toThrow(DomainException);
    });

    it('should reject payload without userId', () => {
      expect(() => strategy.validate({ deviceId: 'device-123' })).toThrow(
        DomainException,
      );
    });

    it('should reject payload without deviceId', () => {
      expect(() => strategy.validate({ userId: 'user-123' })).toThrow(
        DomainException,
      );
    });

    it('should reject empty userId', () => {
      expect(() =>
        strategy.validate({
          userId: '',
          deviceId: 'device-123',
        }),
      ).toThrow(DomainException);
    });

    it('should reject empty deviceId', () => {
      expect(() =>
        strategy.validate({
          userId: 'user-123',
          deviceId: '',
        }),
      ).toThrow(DomainException);
    });

    it('should reject non-string deviceId', () => {
      expect(() =>
        strategy.validate({
          userId: 'user-123',
          deviceId: 123,
        }),
      ).toThrow(DomainException);
    });

    it('should throw Unauthorized domain exception for invalid payload', () => {
      try {
        strategy.validate({
          userId: 'user-123',
          deviceId: null,
        });
        fail('Expected strategy to reject invalid payload');
      } catch (error) {
        expect(error).toBeInstanceOf(DomainException);
        expect((error as DomainException).code).toBe(
          DomainExceptionCode.Unauthorized,
        );
      }
    });
  });
});
