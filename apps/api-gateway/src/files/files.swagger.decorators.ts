import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export const FILES_TAG = 'Files';

export const FileSwaggerDecorators = {
  apiTags: () => applyDecorators(ApiTags(FILES_TAG)),

  upload: () =>
    applyDecorators(
      ApiOperation({ summary: 'Upload a file' }),
      ApiConsumes('multipart/form-data'),
      ApiBody({
        schema: {
          type: 'object',
          properties: {
            file: {
              type: 'string',
              format: 'binary',
              description: 'The file to upload (JPEG or PNG, max 10MB)',
            },
          },
          required: ['file'],
        },
      }),
      ApiResponse({ status: 201, description: 'File uploaded successfully.' }),
      ApiResponse({
        status: 400,
        description: 'Bad request (invalid type or size).',
      }),
    ),
};
