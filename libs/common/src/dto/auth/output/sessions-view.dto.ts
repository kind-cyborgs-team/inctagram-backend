import { ApiProperty } from '@nestjs/swagger';

import { DeviceViewDto } from './device-view.dto';

export class SessionsViewDto {
  @ApiProperty({ type: DeviceViewDto })
  current!: DeviceViewDto;

  @ApiProperty({ type: [DeviceViewDto] })
  others!: DeviceViewDto[];
}
