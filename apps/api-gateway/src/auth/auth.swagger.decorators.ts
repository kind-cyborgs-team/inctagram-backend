import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ApiBody } from '@nestjs/swagger';

import { LoginDto } from '@app/common/dto/auth/input/login.dto';
import { AccessTokenViewDto } from '@app/common/dto/auth/output/access-token-view.dto';
import { MeViewDto } from '@app/common/dto/auth/output/me-view.dto';
import { RecoveryCodeViewDto } from '@app/common/dto/auth/output/recovery-code-view.dto';

export const AUTH_TAG = 'Auth';

const tooMany = () =>
  ApiResponse({
    status: 429,
    description: 'More than 5 attempts from one IP-address during 10 seconds',
  });

export const AuthSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(AUTH_TAG)),

  registration: () =>
    applyDecorators(
      ApiOperation({
        summary:
          'Registration in the system. Email with confirmation code will be sent',
      }),
      ApiResponse({ status: 204, description: 'Confirmation email sent' }),
      ApiResponse({
        status: 400,
        description: 'Validation errors or user already exists',
      }),
      tooMany(),
    ),

  registrationConfirmation: () =>
    applyDecorators(
      ApiOperation({ summary: 'Confirm registration' }),
      ApiResponse({ status: 204, description: 'Email verified' }),
      ApiResponse({ status: 400, description: 'Code is incorrect or expired' }),
      tooMany(),
    ),

  registrationEmailResending: () =>
    applyDecorators(
      ApiOperation({ summary: 'Resend confirmation email' }),
      ApiResponse({ status: 204, description: 'Email sent' }),
      ApiResponse({ status: 400, description: 'Incorrect input data' }),
      tooMany(),
    ),

  login: () =>
    applyDecorators(
      ApiOperation({
        summary: 'Login. Refresh token is set in httpOnly cookie',
      }),
      ApiBody({ type: LoginDto }),
      ApiResponse({ status: 200, type: AccessTokenViewDto }),
      ApiResponse({
        status: 400,
        description: 'Invalid credentials or email not confirmed',
      }),
      ApiResponse({
        status: 401,
        description: 'Authentication failed',
      }),
      tooMany(),
    ),

  refreshTokens: () =>
    applyDecorators(
      ApiCookieAuth('refreshToken'),
      ApiOperation({
        summary:
          'Generate new pair of tokens. Refresh token from cookie will be revoked',
      }),
      ApiResponse({ status: 200, type: AccessTokenViewDto }),
      ApiResponse({
        status: 401,
        description: 'Refresh token is missing, expired or incorrect',
      }),
      tooMany(),
    ),

  logout: () =>
    applyDecorators(
      ApiCookieAuth('refreshToken'),
      ApiOperation({ summary: 'Logout. Current device session is removed' }),
      ApiResponse({ status: 204, description: 'Success' }),
      ApiResponse({
        status: 401,
        description: 'Refresh token is missing, expired or incorrect',
      }),
    ),

  me: () =>
    applyDecorators(
      ApiBearerAuth(),
      ApiOperation({ summary: 'Get information about current user' }),
      ApiResponse({ status: 200, type: MeViewDto }),
      ApiResponse({
        status: 401,
        description: 'Access token is missing, expired or incorrect',
      }),
    ),

  passwordRecovery: () =>
    applyDecorators(
      ApiOperation({
        summary: 'Password recovery. Email with recovery code will be sent',
      }),
      ApiResponse({ status: 204, description: 'Success' }),
      ApiResponse({
        status: 400,
        description: 'Validation errors or reCAPTCHA failure',
      }),
      tooMany(),
    ),

  passwordRecoveryResending: () =>
    applyDecorators(
      ApiOperation({ summary: 'Resend password recovery email' }),
      ApiResponse({ status: 204, description: 'Success' }),
      ApiResponse({ status: 400, description: 'Incorrect input data' }),
      tooMany(),
    ),

  checkRecoveryCode: () =>
    applyDecorators(
      ApiOperation({ summary: 'Check recovery code for valid' }),
      ApiResponse({ status: 200, type: RecoveryCodeViewDto }),
      ApiResponse({
        status: 400,
        description: 'Code is incorrect, expired or already applied',
      }),
      tooMany(),
    ),

  newPassword: () =>
    applyDecorators(
      ApiOperation({
        summary: 'Confirm password recovery. All sessions are terminated',
      }),
      ApiResponse({ status: 204, description: 'Password changed' }),
      ApiResponse({ status: 400, description: 'Incorrect input data' }),
      tooMany(),
    ),
};
