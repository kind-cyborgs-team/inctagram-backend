import { ApiProperty } from '@nestjs/swagger';

import { IsEmail } from 'class-validator';

import { AUTH_MESSAGES, TrimLowerCase } from '../auth-validation';

export class PasswordRecoveryResendingDto {
  @ApiProperty({ example: 'email@example.com' })
  @TrimLowerCase()
  @IsEmail({}, { message: AUTH_MESSAGES.email })
  email!: string;
}
