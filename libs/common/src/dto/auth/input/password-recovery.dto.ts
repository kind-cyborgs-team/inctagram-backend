import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { IsEmail, IsOptional, IsString } from 'class-validator';

import { AUTH_MESSAGES, TrimLowerCase } from '../auth-validation';

export class PasswordRecoveryDto {
  @ApiProperty({ example: 'email@example.com' })
  @TrimLowerCase()
  @IsEmail({}, { message: AUTH_MESSAGES.email })
  email!: string;

  @ApiPropertyOptional({
    description: 'Токен reCAPTCHA (проверка добавится позже)',
  })
  @IsOptional()
  @IsString()
  recaptcha?: string;
}
