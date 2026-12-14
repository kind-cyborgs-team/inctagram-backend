import { HttpException, HttpStatus, Logger } from '@nestjs/common';

import {
  DomainExceptionCode,
  ErrorResponseBody,
  Extension,
} from './domain-exception';
import { isRpcErrorPayload } from './rpc-error';

const logger = new Logger('RpcExceptionMapper');

function mapDomainCodeToHttpStatus(code: DomainExceptionCode): HttpStatus {
  switch (code) {
    case DomainExceptionCode.NotFound:
      return HttpStatus.NOT_FOUND;

    case DomainExceptionCode.BadRequest:
    case DomainExceptionCode.ValidationError:
    case DomainExceptionCode.EmailNotConfirmed:
    case DomainExceptionCode.ConfirmationCodeExpired:
    case DomainExceptionCode.PasswordRecoveryCodeExpired:
      return HttpStatus.BAD_REQUEST;

    case DomainExceptionCode.Forbidden:
      return HttpStatus.FORBIDDEN;

    case DomainExceptionCode.Unauthorized:
      return HttpStatus.UNAUTHORIZED;

    case DomainExceptionCode.InternalServerError:
    default:
      return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}

function createErrorResponse(message: string): ErrorResponseBody {
  return {
    errorsMessages: [new Extension(message, 'global')],
  };
}

export function mapRpcErrorToHttpException(exception: unknown): HttpException {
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
