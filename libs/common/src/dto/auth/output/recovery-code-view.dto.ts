import { ApiProperty } from '@nestjs/swagger';

export class RecoveryCodeViewDto {
  @ApiProperty({ example: 'email@example.com' })
  email!: string;
}
