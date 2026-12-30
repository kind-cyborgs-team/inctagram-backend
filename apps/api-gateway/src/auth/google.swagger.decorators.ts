import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export const GOOGLE_AUTH_TAG = 'Google-OAuth2';

export const GoogleAuthSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(GOOGLE_AUTH_TAG)),

  googleLogin: () =>
    applyDecorators(
      ApiOperation({ summary: 'Try login user to the system with google' }),
      ApiResponse({
        status: 200,
        description:
          'Success, returns access token and user email as query parameters, and refresh token as a cookie',
      }),
      ApiResponse({
        status: 429,
        description:
          'More than 5 attempts from one IP address within 10 seconds',
      }),
    ),

  googleCallback: () =>
    applyDecorators(
      ApiOperation({ summary: 'Google callback' }),
      ApiResponse({ status: 200, description: 'Success' }),
    ),
};
