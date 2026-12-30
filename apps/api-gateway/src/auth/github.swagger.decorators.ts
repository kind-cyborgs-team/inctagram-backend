import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export const GITHUB_AUTH_TAG = 'GitHub-OAuth2';

export const GithubAuthSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(GITHUB_AUTH_TAG)),

  githubLogin: () =>
    applyDecorators(
      ApiOperation({ summary: 'Try login user to the system with github' }),
      ApiResponse({
        status: 200,
        description:
          'Success, returns access token and user email as query parameters, and refresh token as a cookie',
      }),
      ApiResponse({
        status: 429,
        description:
          'More than 5 attempts from one IP-address during 10 seconds',
      }),
    ),

  githubCallback: () =>
    applyDecorators(
      ApiOperation({ summary: 'GitHub callback' }),
      ApiResponse({ status: 200, description: 'Success' }),
    ),

  githubUpdateTokens: () =>
    applyDecorators(
      ApiOperation({ summary: 'Update tokens for GitHub OAuth user' }),
      ApiResponse({
        status: 200,
        description:
          'Success, returns new access token and sets refresh token in cookie',
      }),
      ApiResponse({
        status: 401,
        description:
          'JWT refresh token inside cookie is missing, expired or incorrect',
      }),
    ),
};
