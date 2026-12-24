import { Injectable } from '@nestjs/common';

import type { RegistrationDto } from '@app/common/dto/auth/input/registration.dto';

import { EMAIL_CONFIRMATION_TTL_MS } from '../../../../../shared/auth.constants';
import { CryptoService } from '../../../../../shared/crypto.service';

export type NewUserData = {
  user: { userName: string; email: string; passwordHash: string };
  confirmation: { codeHash: string; expiresAt: Date };
  confirmationCode: string;
};

@Injectable()
export class UsersFactory {
  constructor(private readonly cryptoService: CryptoService) {}

  async createForRegistration(dto: RegistrationDto): Promise<NewUserData> {
    const passwordHash = await this.cryptoService.createPasswordHash(
      dto.password,
    );
    const { code, codeHash, expiresAt } = this.cryptoService.generateCode(
      EMAIL_CONFIRMATION_TTL_MS,
    );

    return {
      user: {
        userName: dto.userName,
        email: dto.email,
        passwordHash,
      },
      confirmation: { codeHash, expiresAt },
      confirmationCode: code,
    };
  }
}
