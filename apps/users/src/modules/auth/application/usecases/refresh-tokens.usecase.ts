import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import type {
  ClientInfo,
  TokensPair,
} from '@app/common/dto/auth/auth.payloads';

import { authErrors } from '../../../../../shared/auth.errors';
import { CryptoService } from '../../../../../shared/crypto.service';
import { RefreshSessionValidator } from '../../../sessions/application/ports/refresh-session-validator';
import { SessionsRepository } from '../../../sessions/application/ports/sessions.repository';
import { TokensService } from '../../../sessions/application/ports/tokens.service';
import { UsersRepository } from '../ports/users.repository';

export class RefreshTokensCommand {
  constructor(
    public readonly refreshToken: string,
    public readonly client: ClientInfo,
  ) {}
}

@CommandHandler(RefreshTokensCommand)
export class RefreshTokensUseCase implements ICommandHandler<
  RefreshTokensCommand,
  TokensPair
> {
  constructor(
    private readonly validator: RefreshSessionValidator,
    private readonly usersRepository: UsersRepository,
    private readonly sessionsRepository: SessionsRepository,
    private readonly tokensService: TokensService,
    private readonly cryptoService: CryptoService,
  ) {}

  async execute({
    refreshToken,
    client,
  }: RefreshTokensCommand): Promise<TokensPair> {
    const { session, tokenHash } = await this.validator.validate(refreshToken);

    const user = await this.usersRepository.findById(session.userId);
    if (!user || user.isBlocked) {
      await this.sessionsRepository.deleteById(session.id);
      throw authErrors.unauthorized();
    }

    const accessToken = await this.tokensService.signAccess({
      userId: user.id,
      userName: user.userName,
    });
    const refresh = await this.tokensService.signRefresh({
      userId: user.id,
      deviceId: session.id,
    });

    // Compare-and-swap: если за это время токен уже обменяли, rotate вернёт false
    const rotated = await this.sessionsRepository.rotate(
      session.id,
      tokenHash,
      {
        refreshTokenHash: this.cryptoService.sha256(refresh.token),
        ip: client.ip,
        lastActive: refresh.issuedAt,
        expiresAt: refresh.expiresAt,
      },
    );
    if (!rotated) {
      throw authErrors.unauthorized();
    }

    return { accessToken, refreshToken: refresh.token };
  }
}
