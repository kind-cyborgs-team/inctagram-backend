import { ApiProperty } from '@nestjs/swagger';

export class AccessTokenViewDto {
  @ApiProperty({ description: 'JWT access-токен (15 минут)' })
  accessToken!: string;
}
