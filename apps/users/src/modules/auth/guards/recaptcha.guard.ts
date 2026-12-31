import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { CoreConfig } from '@app/common/core/core.config';
import { PasswordRecoveryDto } from '@app/common/dto/auth/input/password-recovery.dto';

@Injectable()
export class RecaptchaGuard implements CanActivate {
  constructor(private readonly coreConfig: CoreConfig) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const recaptchaSecret = this.coreConfig.recaptchaSecret as string;

    if (!recaptchaSecret) {
      throw new Error('RECAPTCHA_SECRET is not defined in configuration');
    }

    // In microservices, the payload is retrieved from the RpcContext
    const payload = context.switchToRpc().getData<PasswordRecoveryDto>();

    if (!payload || !payload.recaptcha) {
      throw new BadRequestException('reCAPTCHA token is missing');
    }

    const response = await fetch(
      'https://www.google.com/recaptcha/api/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: recaptchaSecret,
          response: payload.recaptcha,
        }),
      },
    );

    const data = (await response.json()) as {
      success: boolean;
      errorCodes?: string[];
    };

    if (!data.success) {
      throw new BadRequestException(
        `reCAPTCHA verification failed: ${data.errorCodes?.join(', ') || 'unknown error'}`,
      );
    }

    return true;
  }
}
