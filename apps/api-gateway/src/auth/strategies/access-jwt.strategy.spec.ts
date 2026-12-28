import { CoreConfig } from '@app/common/core';
import { DomainException, DomainExceptionCode } from '@app/common/exceptions';

import { AccessJwtStrategy } from './access-jwt.strategy';

// Проверка извлечения идентификатора пользователя из проверенной полезной нагрузки access JWT

describe('AccessJwtStrategy', () => {
  let strategy: AccessJwtStrategy;

  beforeEach(() => {
    const config = {
      jwtAccessSecret: 'access-secret',
    } as CoreConfig;

    strategy = new AccessJwtStrategy(config);
  });

  describe('validate', () => {
    it('should return authenticated user for valid payload', () => {
      expect(strategy.validate({ userId: 'user-123' })).toEqual({
        userId: 'user-123',
      });
    });

    it('should reject null payload', () => {
      expect(() => strategy.validate(null)).toThrow(DomainException);
    });

    it('should reject payload without userId', () => {
      expect(() => strategy.validate({})).toThrow(DomainException);
    });

    it('should reject empty userId', () => {
      expect(() => strategy.validate({ userId: '' })).toThrow(DomainException);
    });

    it('should reject userId with whitespace only', () => {
      expect(() => strategy.validate({ userId: '   ' })).toThrow(
        DomainException,
      );
    });

    it('should reject non-string userId', () => {
      expect(() => strategy.validate({ userId: 123 })).toThrow(DomainException);
    });

    it('should throw Unauthorized domain exception for invalid payload', () => {
      try {
        strategy.validate({ userId: null });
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
