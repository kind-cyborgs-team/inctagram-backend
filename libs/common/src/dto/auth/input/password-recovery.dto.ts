import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsString } from 'class-validator';

import { AUTH_MESSAGES, TrimLowerCase } from '../auth-validation';

export class PasswordRecoveryDto {
  @ApiProperty({ example: 'email@example.com' })
  @TrimLowerCase()
  @IsEmail({}, { message: AUTH_MESSAGES.email })
  email!: string;

  @ApiProperty({
    description: 'Токен reCAPTCHA (проверка добавится позже)',
  })
  @IsString()
  recaptcha?: string;
}
