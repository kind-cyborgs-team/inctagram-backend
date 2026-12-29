import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export const POSTS_TAG = 'Posts';

export const PostSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(POSTS_TAG)),

  create: () =>
    applyDecorators(
      ApiOperation({ summary: 'Create a new post' }),
      ApiResponse({ status: 201, description: 'Post created successfully.' }),
      ApiResponse({ status: 400, description: 'Bad request.' }),
    ),

  findAll: () =>
    applyDecorators(
      ApiOperation({ summary: 'Get all posts' }),
      ApiResponse({ status: 200, description: 'List of posts returned.' }),
    ),

  findById: () =>
    applyDecorators(
      ApiOperation({ summary: 'Get post by ID' }),
      ApiResponse({ status: 200, description: 'Post found.' }),
      ApiResponse({ status: 404, description: 'Post not found.' }),
    ),

  update: () =>
    applyDecorators(
      ApiOperation({ summary: 'Update a post' }),
      ApiResponse({ status: 200, description: 'Post updated successfully.' }),
      ApiResponse({ status: 400, description: 'Bad request.' }),
      ApiResponse({ status: 404, description: 'Post not found.' }),
    ),

  delete: () =>
    applyDecorators(
      ApiOperation({ summary: 'Delete a post' }),
      ApiResponse({ status: 200, description: 'Post deleted successfully.' }),
      ApiResponse({ status: 404, description: 'Post not found.' }),
    ),
};
