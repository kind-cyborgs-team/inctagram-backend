import { Test, TestingModule } from '@nestjs/testing';

import { DomainExceptionCode } from '@app/common/exceptions';
import { DatabaseService } from '@app/database';

import { UsersService } from './users.service';

describe('UsersService', () => {
  let usersService: UsersService;

  const databaseServiceMock = {
    user: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: DatabaseService,
          useValue: databaseServiceMock,
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
  });

  describe('create', () => {
    it('should create a user', async () => {
      const dto = { login: 'test-user' };
      const expectedUser = { id: '1', login: 'test-user' };

      databaseServiceMock.user.create.mockResolvedValue(expectedUser);

      const result = await usersService.create(dto);

      expect(databaseServiceMock.user.create).toHaveBeenCalledWith({
        data: { login: 'test-user' },
      });
      expect(result).toEqual(expectedUser);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const expectedUsers = [
        { id: '1', login: 'user-1' },
        { id: '2', login: 'user-2' },
      ];

      databaseServiceMock.user.findMany.mockResolvedValue(expectedUsers);

      const result = await usersService.findAll();

      expect(databaseServiceMock.user.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual(expectedUsers);
    });
  });

  describe('findById', () => {
    it('should return a user by ID', async () => {
      const expectedUser = { id: '1', login: 'test-user' };

      databaseServiceMock.user.findUnique.mockResolvedValue(expectedUser);

      const result = await usersService.findById('1');

      expect(databaseServiceMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(expectedUser);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      databaseServiceMock.user.findUnique.mockResolvedValue(null);

      await expect(usersService.findById('unknown-id')).rejects.toMatchObject({
        code: DomainExceptionCode.NotFound,
        message: 'User with ID unknown-id not found',
      });
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updatedUser = { id: '1', login: 'updated-user' };

      databaseServiceMock.user.findUnique.mockResolvedValue({
        id: '1',
        login: 'old-user',
      });
      databaseServiceMock.user.update.mockResolvedValue(updatedUser);

      const result = await usersService.update('1', {
        login: 'updated-user',
      });

      expect(databaseServiceMock.user.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { login: 'updated-user' },
      });
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      databaseServiceMock.user.findUnique.mockResolvedValue(null);

      await expect(
        usersService.update('unknown-id', { login: 'new-login' }),
      ).rejects.toMatchObject({
        code: DomainExceptionCode.NotFound,
        message: 'User with ID unknown-id not found',
      });

      expect(databaseServiceMock.user.update).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a user', async () => {
      const deletedUser = { id: '1', login: 'test-user' };

      databaseServiceMock.user.findUnique.mockResolvedValue(deletedUser);
      databaseServiceMock.user.delete.mockResolvedValue(deletedUser);

      const result = await usersService.delete('1');

      expect(databaseServiceMock.user.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(deletedUser);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      databaseServiceMock.user.findUnique.mockResolvedValue(null);

      await expect(usersService.delete('unknown-id')).rejects.toMatchObject({
        code: DomainExceptionCode.NotFound,
        message: 'User with ID unknown-id not found',
      });

      expect(databaseServiceMock.user.delete).not.toHaveBeenCalled();
    });
  });
});
