import { applyDecorators } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { SessionsViewDto } from '@app/common/dto/auth/output/sessions-view.dto';

const unauthorized = () =>
  ApiResponse({ status: 401, description: 'Unauthorized' });
const tooMany = () =>
  ApiResponse({
    status: 429,
    description: 'More than 5 attempts from one IP-address during 10 seconds',
  });

export const SessionsSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags('Devices')),

  getAll: () =>
    applyDecorators(
      ApiCookieAuth('refreshToken'),
      ApiOperation({ summary: 'Retrieve all sessions of the current user' }),
      ApiResponse({ status: 200, type: SessionsViewDto }),
      unauthorized(),
      tooMany(),
    ),

  terminateOthers: () =>
    applyDecorators(
      ApiCookieAuth('refreshToken'),
      ApiOperation({ summary: 'Delete all sessions except the current one' }),
      ApiResponse({ status: 204, description: 'Sessions deleted' }),
      unauthorized(),
      tooMany(),
    ),

  terminateOne: () =>
    applyDecorators(
      ApiCookieAuth('refreshToken'),
      ApiOperation({ summary: 'Delete a session by deviceId' }),
      ApiResponse({ status: 204, description: 'Session deleted' }),
      ApiResponse({ status: 400, description: 'Invalid deviceId format' }),
      unauthorized(),
      ApiResponse({
        status: 403,
        description: 'Session belongs to another user',
      }),
      ApiResponse({ status: 404, description: 'Session not found' }),
      tooMany(),
    ),
};
