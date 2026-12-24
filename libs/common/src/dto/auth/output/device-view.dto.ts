import { ApiProperty } from '@nestjs/swagger';

export class DeviceViewDto {
  @ApiProperty({ format: 'uuid' })
  deviceId!: string;

  @ApiProperty({ example: '127.0.0.1' })
  ip!: string;

  @ApiProperty({ example: '2026-12-21T12:03:14.565Z' })
  lastActive!: string;

  @ApiProperty({ example: 'Chrome' })
  browserName!: string;

  @ApiProperty({ example: '117.0.0.0' })
  browserVersion!: string;

  @ApiProperty({ example: 'iPhone' })
  deviceName!: string;

  @ApiProperty({ example: 'iOS' })
  osName!: string;

  @ApiProperty({ example: '14.3' })
  osVersion!: string;

  @ApiProperty({ example: 'mobile' })
  deviceType!: string;
}
