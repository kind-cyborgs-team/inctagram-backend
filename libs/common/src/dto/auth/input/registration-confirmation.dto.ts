import { ApiProperty } from '@nestjs/swagger';

import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RegistrationConfirmationDto {
  @ApiProperty({ description: 'Код из письма' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  confirmationCode!: string;
}
