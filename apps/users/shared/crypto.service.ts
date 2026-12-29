import { Injectable } from '@nestjs/common';

import * as bcrypt from 'bcrypt';
import { createHash, randomUUID } from 'crypto';

@Injectable()
export class CryptoService {
  createPasswordHash(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  // Детерминированный хэш для поиска по коду и сверки refresh-токена
  sha256(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  // code уходит только в письмо, в БД хранится codeHash
  generateCode(ttlMs: number): {
    code: string;
    codeHash: string;
    expiresAt: Date;
  } {
    const code = randomUUID();

    return {
      code,
      codeHash: this.sha256(code),
      expiresAt: new Date(Date.now() + ttlMs),
    };
  }

  private readonly dummyHash = bcrypt.hashSync(randomUUID(), 10);

  async verifyPassword(
    password: string,
    hash: string | null,
  ): Promise<boolean> {
    const ok = await bcrypt.compare(password, hash ?? this.dummyHash);

    return hash !== null && ok;
  }
}
