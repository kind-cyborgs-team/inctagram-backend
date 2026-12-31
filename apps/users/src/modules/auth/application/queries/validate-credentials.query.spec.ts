import { ValidateCredentialsQueryHandler } from './validate-credentials.query';

describe('ValidateCredentialsQueryHandler', () => {
  let handler: ValidateCredentialsQueryHandler;

  const usersRepository = {
    findByEmail: jest.fn(),
  };

  const cryptoService = {
    verifyPassword: jest.fn(),
  };

  const user = {
    id: 'user-123',
    userName: 'testuser',
    email: 'test@example.com',
    passwordHash: 'hashed-password',
    isEmailConfirmed: true,
    isBlocked: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    handler = new ValidateCredentialsQueryHandler(
      usersRepository as unknown as ConstructorParameters<
        typeof ValidateCredentialsQueryHandler
      >[0],
      cryptoService as unknown as ConstructorParameters<
        typeof ValidateCredentialsQueryHandler
      >[1],
    );
  });

  it('should return userId for valid credentials', async () => {
    usersRepository.findByEmail.mockResolvedValue(user);
    cryptoService.verifyPassword.mockResolvedValue(true);

    const result = await handler.execute({
      dto: {
        email: 'test@example.com',
        password: 'Password123',
      },
    });

    expect(result).toEqual({
      userId: 'user-123',
    });
  });

  it('should reject invalid password', async () => {
    usersRepository.findByEmail.mockResolvedValue(user);
    cryptoService.verifyPassword.mockResolvedValue(false);

    await expect(
      handler.execute({
        dto: {
          email: 'test@example.com',
          password: 'wrong',
        },
      }),
    ).rejects.toThrow();

    expect(cryptoService.verifyPassword).toHaveBeenCalled();
  });

  it('should reject unconfirmed email', async () => {
    usersRepository.findByEmail.mockResolvedValue({
      ...user,
      isEmailConfirmed: false,
    });

    cryptoService.verifyPassword.mockResolvedValue(true);

    await expect(
      handler.execute({
        dto: {
          email: 'test@example.com',
          password: 'Password123',
        },
      }),
    ).rejects.toThrow();
  });

  it('should reject blocked user', async () => {
    usersRepository.findByEmail.mockResolvedValue({
      ...user,
      isBlocked: true,
    });

    cryptoService.verifyPassword.mockResolvedValue(true);

    await expect(
      handler.execute({
        dto: {
          email: 'test@example.com',
          password: 'Password123',
        },
      }),
    ).rejects.toThrow();
  });

  it('should verify password even when user does not exist', async () => {
    usersRepository.findByEmail.mockResolvedValue(null);
    cryptoService.verifyPassword.mockResolvedValue(false);

    await expect(
      handler.execute({
        dto: {
          email: 'unknown@example.com',
          password: 'Password123',
        },
      }),
    ).rejects.toThrow();

    expect(cryptoService.verifyPassword).toHaveBeenCalledWith(
      'Password123',
      null,
    );
  });
});
