import { ApiProperty } from '@nestjs/swagger';

export class MeViewDto {
  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty({ example: 'user_name-1' })
  userName!: string;

  @ApiProperty({ example: 'email@example.com' })
  email!: string;

  @ApiProperty()
  isBlocked!: boolean;
}
