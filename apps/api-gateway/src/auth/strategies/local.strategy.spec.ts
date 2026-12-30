import { ClientProxy } from '@nestjs/microservices';

import { of, throwError } from 'rxjs';

import { AUTH_PATTERNS } from '@app/common/messaging/auth.patterns';

import { LocalStrategy } from './local.strategy';

// Проверка передачи учётных данных микросервису Users для аутентификации
describe('LocalStrategy', () => {
  let strategy: LocalStrategy;

  let usersClient: {
    send: jest.Mock;
  };

  beforeEach(() => {
    usersClient = {
      send: jest.fn().mockReturnValue(of({ userId: 'user-123' })),
    };

    strategy = new LocalStrategy(usersClient as unknown as ClientProxy);
  });

  describe('validate', () => {
    it('should validate credentials through Users microservice', async () => {
      const result = await strategy.validate('test@example.com', 'Password123');

      expect(usersClient.send).toHaveBeenCalledTimes(1);
      // Проверка учётных данных должна выполняться микросервисом Users, а не непосредственно в API Gateway
      expect(usersClient.send).toHaveBeenCalledWith(
        AUTH_PATTERNS.VALIDATE_CREDENTIALS,
        {
          email: 'test@example.com',
          password: 'Password123',
        },
      );

      expect(result).toEqual({
        userId: 'user-123',
      });
    });

    it('should propagate authentication errors from Users microservice', async () => {
      usersClient.send.mockReturnValueOnce(
        throwError(() => new Error('Invalid credentials')),
      );

      await expect(
        strategy.validate('test@example.com', 'wrong-password'),
      ).rejects.toThrow();
    });

    it('should propagate unavailable Users microservice errors', async () => {
      usersClient.send.mockReturnValueOnce(
        throwError(() => new Error('Connection refused')),
      );

      await expect(
        strategy.validate('test@example.com', 'Password123'),
      ).rejects.toThrow();
    });
  });
});
