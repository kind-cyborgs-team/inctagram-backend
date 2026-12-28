import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import type {
  ClientInfo,
  TokensPair,
} from '@app/common/dto/auth/auth.payloads';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { SessionsFactory } from '../../../sessions/application/factories/sessions.factory';
import { SessionsRepository } from '../../../sessions/application/ports/sessions.repository';
import { TokensService } from '../../../sessions/application/ports/tokens.service';
import { UsersRepository } from '../ports/users.repository';

export class LoginUserCommand {
  constructor(
    public readonly userId: string,
    public readonly client: ClientInfo,
  ) {}
}

@CommandHandler(LoginUserCommand)
export class LoginUserUseCase implements ICommandHandler<
  LoginUserCommand,
  TokensPair
> {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly sessionsRepository: SessionsRepository,
    private readonly sessionsFactory: SessionsFactory,
    private readonly tokensService: TokensService,
    private readonly cryptoService: CryptoService,
  ) {}

  async execute({ userId, client }: LoginUserCommand): Promise<TokensPair> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw authErrors.invalidCredentials();
    }

    if (!user.isEmailConfirmed) {
      throw authErrors.emailNotConfirmed();
    }

    if (user.isBlocked) {
      throw authErrors.userBlocked();
    }

    const draft = this.sessionsFactory.createDraft(user.id, client);

    const accessToken = await this.tokensService.signAccess({
      userId: user.id,
      userName: user.userName,
    });
    const refresh = await this.tokensService.signRefresh({
      userId: user.id,
      deviceId: draft.id,
    });

    await this.sessionsRepository.create({
      ...draft,
      refreshTokenHash: this.cryptoService.sha256(refresh.token),
      lastActive: refresh.issuedAt,
      expiresAt: refresh.expiresAt,
    });

    return { accessToken, refreshToken: refresh.token };
  }
}
