import { HttpException, HttpStatus, Logger } from '@nestjs/common';

import { TimeoutError } from 'rxjs';

import { ErrorResponseBody, Extension } from './domain-exception';
import { mapDomainCodeToHttpStatus } from './map-domain-code-to-http-status';
import { isRpcErrorPayload } from './rpc-error';

const logger = new Logger('RpcExceptionMapper');

const UNAVAILABLE_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENOTFOUND',
  'ETIMEDOUT',
]);

function createErrorResponse(message: string): ErrorResponseBody {
  return {
    errorsMessages: [new Extension(message, 'global')],
  };
}

function isServiceUnavailableError(error: unknown): boolean {
  if (error instanceof TimeoutError) {
    return true;
  }

  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return false;
  }

  return (
    typeof error.code === 'string' && UNAVAILABLE_ERROR_CODES.has(error.code)
  );
}

export function mapRpcErrorToHttpException(exception: unknown): HttpException {
  if (isServiceUnavailableError(exception)) {
    return new HttpException(
      createErrorResponse('Service unavailable'),
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }

  if (!isRpcErrorPayload(exception)) {
    logger.error(
      'Unexpected error received from TCP microservice',
      exception instanceof Error ? exception.stack : undefined,
    );

    return new HttpException(
      createErrorResponse('Internal server error'),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  if (exception.type === 'INTERNAL_ERROR') {
    return new HttpException(
      createErrorResponse('Internal server error'),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  const status =
    exception.code === null
      ? HttpStatus.INTERNAL_SERVER_ERROR
      : mapDomainCodeToHttpStatus(exception.code);

  return new HttpException(
    {
      errorsMessages: exception.errorsMessages,
    },
    status,
  );
}
