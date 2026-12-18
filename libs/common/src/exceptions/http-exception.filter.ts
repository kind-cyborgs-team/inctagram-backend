import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import { Request, Response } from 'express';

import {
  DomainException,
  ErrorResponseBody,
  Extension,
} from './domain-exception';
import { mapDomainCodeToHttpStatus } from './map-domain-code-to-http-status';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();

    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    if (response.headersSent) {
      this.logger.warn(
        `Response already sent: ${request.method} ${request.url}`,
      );
      return;
    }

    if (exception instanceof DomainException) {
      response.status(mapDomainCodeToHttpStatus(exception.code)).json({
        errorsMessages: exception.errorsMessages,
      } satisfies ErrorResponseBody);

      return;
    }

    if (exception instanceof HttpException) {
      response
        .status(exception.getStatus())
        .json(this.getHttpExceptionBody(exception));

      return;
    }

    this.logUnhandledException(exception, request);

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      errorsMessages: [new Extension('Internal server error', 'global')],
    } satisfies ErrorResponseBody);
  }

  private getHttpExceptionBody(exception: HttpException): ErrorResponseBody {
    const exceptionResponse = exception.getResponse();

    if (typeof exceptionResponse === 'string') {
      return {
        errorsMessages: [new Extension(exceptionResponse, 'global')],
      };
    }

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const body = exceptionResponse as {
        message?: string | string[];
        errorsMessages?: Extension[];
      };

      if (Array.isArray(body.errorsMessages)) {
        return {
          errorsMessages: body.errorsMessages,
        };
      }

      const messages = Array.isArray(body.message)
        ? body.message
        : body.message
          ? [body.message]
          : [exception.message];

      return {
        errorsMessages: messages.map(
          (message) => new Extension(message, 'global'),
        ),
      };
    }

    return {
      errorsMessages: [new Extension('Internal server error', 'global')],
    };
  }

  private logUnhandledException(exception: unknown, request: Request): void {
    const message =
      exception instanceof Error ? exception.message : 'Unknown exception';

    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error(`${request.method} ${request.url}: ${message}`, stack);
  }
}
