import { Injectable } from '@nestjs/common';

import type { DeviceViewDto } from '@app/common/dto/auth/output/device-view.dto';
import type { SessionsViewDto } from '@app/common/dto/auth/output/sessions-view.dto';
import { formatDateTime } from '@app/common/utils/date-format';
import { DatabaseService } from '@app/database';

import { authErrors } from '../../../../shared/auth.errors';
import { SessionsQueryRepository } from '../application/ports/sessions.query-repository';
import type { SessionRecord } from '../domain/session.types';

const toDeviceView = (s: SessionRecord): DeviceViewDto => ({
  deviceId: s.id,
  ip: s.ip,
  lastActive: formatDateTime(s.lastActive),
  browserName: s.browserName,
  browserVersion: s.browserVersion,
  deviceName: s.deviceName,
  osName: s.osName,
  osVersion: s.osVersion,
  deviceType: s.deviceType,
});

@Injectable()
export class PrismaSessionsQueryRepository extends SessionsQueryRepository {
  constructor(private readonly db: DatabaseService) {
    super();
  }

  async getUserSessions(
    userId: string,
    currentDeviceId: string,
  ): Promise<SessionsViewDto> {
    const sessions = await this.db.session.findMany({
      where: { userId, expiresAt: { gt: new Date() } },
      orderBy: { lastActive: 'desc' },
    });

    const current = sessions.find((s) => s.id === currentDeviceId);
    if (!current) {
      throw authErrors.unauthorized();
    }

    return {
      current: toDeviceView(current),
      others: sessions
        .filter((s) => s.id !== currentDeviceId)
        .map(toDeviceView),
    };
  }
}
