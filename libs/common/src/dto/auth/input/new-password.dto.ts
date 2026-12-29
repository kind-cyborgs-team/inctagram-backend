import { ApiProperty } from '@nestjs/swagger';

import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { AUTH_MESSAGES, PASSWORD_REGEX } from '../auth-validation';

export class NewPasswordDto {
  @ApiProperty({ example: 'Ex4mple!', minLength: 6, maxLength: 20 })
  @IsString()
  @MinLength(6, { message: AUTH_MESSAGES.passwordMin })
  @MaxLength(20, { message: AUTH_MESSAGES.passwordMax })
  @Matches(PASSWORD_REGEX, { message: AUTH_MESSAGES.passwordFormat })
  newPassword!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  recoveryCode!: string;
}
