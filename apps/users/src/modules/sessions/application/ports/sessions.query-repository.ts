import type { SessionsViewDto } from '@app/common/dto/auth/output/sessions-view.dto';

export abstract class SessionsQueryRepository {
  // current определяется по currentDeviceId; даты уже в формате dd.MM.yyyy HH:mm
  abstract getUserSessions(
    userId: string,
    currentDeviceId: string,
  ): Promise<SessionsViewDto>;
}
