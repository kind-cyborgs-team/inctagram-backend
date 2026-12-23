import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export const USERS_TAG = 'Users';

export const UserSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(USERS_TAG)),

  create: () =>
    applyDecorators(
      ApiOperation({ summary: 'Create a new user' }),
      ApiResponse({ status: 201, description: 'User created successfully.' }),
      ApiResponse({ status: 400, description: 'Bad request.' }),
    ),

  findAll: () =>
    applyDecorators(
      ApiOperation({ summary: 'Get all users' }),
      ApiResponse({ status: 200, description: 'List of users returned.' }),
    ),

  findById: () =>
    applyDecorators(
      ApiOperation({ summary: 'Get user by ID' }),
      ApiResponse({ status: 200, description: 'User found.' }),
      ApiResponse({ status: 404, description: 'User not found.' }),
    ),

  update: () =>
    applyDecorators(
      ApiOperation({ summary: 'Update a user' }),
      ApiResponse({ status: 200, description: 'User updated successfully.' }),
      ApiResponse({ status: 400, description: 'Bad request.' }),
      ApiResponse({ status: 404, description: 'User not found.' }),
    ),

  delete: () =>
    applyDecorators(
      ApiOperation({ summary: 'Delete a user' }),
      ApiResponse({ status: 200, description: 'User deleted successfully.' }),
      ApiResponse({ status: 404, description: 'User not found.' }),
    ),
};
