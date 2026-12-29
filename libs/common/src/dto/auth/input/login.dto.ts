import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

import { AUTH_MESSAGES, TrimLowerCase } from '../auth-validation';

export class LoginDto {
  @ApiProperty({ example: 'email@example.com' })
  @TrimLowerCase()
  @IsEmail({}, { message: AUTH_MESSAGES.email })
  email!: string;

  @ApiProperty({ example: 'Ex4mple!' })
  @IsString()
  @IsNotEmpty()
  password!: string;
}
