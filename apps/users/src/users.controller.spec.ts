import { Test, TestingModule } from '@nestjs/testing';

import { UsersController } from './users.controller';
import { UsersModule } from './users.module';

describe('UsersController', () => {
  let usersController: UsersController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [UsersModule],
    }).compile();

    usersController = app.get<UsersController>(UsersController);
  });

  describe('health', () => {
    it('should return "OK"', () => {
      expect(usersController.getHealth()).toBe('OK');
    });
  });
});
