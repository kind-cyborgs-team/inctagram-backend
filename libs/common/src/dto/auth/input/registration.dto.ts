import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  Equals,
  IsBoolean,
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  AUTH_MESSAGES,
  PASSWORD_REGEX,
  TrimLowerCase,
  USER_NAME_REGEX,
} from '../auth-validation';

export class RegistrationDto {
  @ApiProperty({ example: 'user_name-1', minLength: 6, maxLength: 30 })
  @IsString()
  @MinLength(6, { message: AUTH_MESSAGES.userNameMin })
  @MaxLength(30, { message: AUTH_MESSAGES.userNameMax })
  @Matches(USER_NAME_REGEX, { message: AUTH_MESSAGES.userNameChars })
  userName!: string;

  @ApiProperty({ example: 'email@example.com' })
  @TrimLowerCase()
  @IsEmail({}, { message: AUTH_MESSAGES.email })
  email!: string;

  @ApiProperty({ example: 'Ex4mple!', minLength: 6, maxLength: 20 })
  @IsString()
  @MinLength(6, { message: AUTH_MESSAGES.passwordMin })
  @MaxLength(20, { message: AUTH_MESSAGES.passwordMax })
  @Matches(PASSWORD_REGEX, { message: AUTH_MESSAGES.passwordFormat })
  password!: string;

  @ApiProperty({
    description: 'Согласие с Terms of Service и Privacy Policy',
  })
  @IsBoolean()
  @Equals(true, { message: AUTH_MESSAGES.agreeToTerms })
  agreeToTerms!: boolean;
}
