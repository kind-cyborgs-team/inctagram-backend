import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import type { AuthenticatedUser } from '@app/common/dto/auth/auth.payloads';
import type { LoginDto } from '@app/common/dto/auth/input/login.dto';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { UsersRepository } from '../ports/users.repository';

export class ValidateCredentialsQuery {
  constructor(public readonly dto: LoginDto) {}
}

@QueryHandler(ValidateCredentialsQuery)
export class ValidateCredentialsQueryHandler implements IQueryHandler<
  ValidateCredentialsQuery,
  AuthenticatedUser
> {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
  ) {}

  async execute({ dto }: ValidateCredentialsQuery): Promise<AuthenticatedUser> {
    const user = await this.usersRepository.findByEmail(dto.email);
    const passwordOk = await this.cryptoService.verifyPassword(
      dto.password,
      user?.passwordHash ?? null,
    );

    if (!user || !passwordOk) {
      throw authErrors.invalidCredentials();
    }

    if (!user.isEmailConfirmed) {
      throw authErrors.emailNotConfirmed();
    }

    if (user.isBlocked) {
      throw authErrors.userBlocked();
    }

    return {
      userId: user.id,
    };
  }
}
