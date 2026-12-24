import { ApiProperty } from '@nestjs/swagger';

import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CheckRecoveryCodeDto {
  @ApiProperty({ description: 'Код из письма восстановления' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  recoveryCode!: string;
}
