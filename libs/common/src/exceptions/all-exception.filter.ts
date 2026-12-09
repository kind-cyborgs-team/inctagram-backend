import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Request, Response } from 'express';

import {
  DomainException,
  DomainExceptionCode,
  ErrorResponseBody,
  Extension,
} from './domain-exception.filter';

@Catch()
@Injectable()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly configService: ConfigService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (exception instanceof DomainException) {
      const status = this.mapDomainCodeToHttpStatus(exception.code);

      response.status(status).json({
        errorsMessages: exception.errorsMessages,
      } satisfies ErrorResponseBody);

      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();

      response.status(status).json(this.getHttpExceptionBody(exception));

      return;
    }

    this.logger.error(
      `Unhandled exception on ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      errorsMessages: [new Extension('Internal server error', 'global')],
    } satisfies ErrorResponseBody);
  }

  private mapDomainCodeToHttpStatus(code: DomainExceptionCode): HttpStatus {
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
        return HttpStatus.INTERNAL_SERVER_ERROR;

      default:
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }

  private getHttpExceptionBody(exception: HttpException): ErrorResponseBody {
    const exceptionResponse = exception.getResponse();

    if (typeof exceptionResponse === 'string') {
      return {
        errorsMessages: [new Extension(exceptionResponse, 'global')],
      };
    }

    const response = exceptionResponse as {
      message?: string | string[];
      errorsMessages?: Extension[];
    };

    if (response.errorsMessages) {
      return {
        errorsMessages: response.errorsMessages,
      };
    }

    const messages = Array.isArray(response.message)
      ? response.message
      : response.message
        ? [response.message]
        : [exception.message];

    return {
      errorsMessages: messages.map(
        (message) => new Extension(message, 'global'),
      ),
    };
  }
}
