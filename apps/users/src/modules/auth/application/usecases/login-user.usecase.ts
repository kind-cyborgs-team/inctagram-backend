import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import type {
  ClientInfo,
  TokensPair,
} from '@app/common/dto/auth/auth.payloads';
import type { LoginDto } from '@app/common/dto/auth/input/login.dto';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { SessionsFactory } from '../../../sessions/application/factories/sessions.factory';
import { SessionsRepository } from '../../../sessions/application/ports/sessions.repository';
import { TokensService } from '../../../sessions/application/ports/tokens.service';
import { UsersRepository } from '../ports/users.repository';

export class LoginUserCommand {
  constructor(
    public readonly dto: LoginDto,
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

  async execute({ dto, client }: LoginUserCommand): Promise<TokensPair> {
    const user = await this.usersRepository.findByEmail(dto.email);

    // Хэш сравниваем всегда, даже если пользователя нет (одинаковое время ответа)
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

    // deviceId нужен до подписи refresh, поэтому сначала черновик сессии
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
