import { ArgumentsHost, Catch, Logger } from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';

import { Observable } from 'rxjs';

import {
  DomainException,
  DomainExceptionCode,
  Extension,
} from './domain-exception';
import { RpcErrorPayload, isRpcErrorPayload } from './rpc-error';

@Catch()
export class RpcExceptionsFilter extends BaseRpcExceptionFilter {
  private readonly logger = new Logger(RpcExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): Observable<unknown> {
    console.log('[RpcExceptionsFilter] catch() CALLED');
    console.log({
      exceptionName:
        exception instanceof Error
          ? exception.constructor.name
          : typeof exception,
      isDomainException: exception instanceof DomainException,
      isRpcException: exception instanceof RpcException,
    });

    if (exception instanceof RpcException) {
      const error = exception.getError();

      if (isRpcErrorPayload(error)) {
        return super.catch(new RpcException(error), host);
      }

      this.logger.warn('Received an RPC exception with an invalid payload');

      return this.createInternalError(host);
    }

    if (exception instanceof DomainException) {
      if (exception.code === DomainExceptionCode.InternalServerError) {
        return this.createInternalError(host);
      }

      const payload: RpcErrorPayload = {
        type: 'DOMAIN_ERROR',
        code: exception.code,
        errorsMessages: exception.errorsMessages,
      };

      return super.catch(new RpcException(payload), host);
    }

    const message =
      exception instanceof Error ? exception.message : 'Unknown exception';

    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error(message, stack);

    return this.createInternalError(host);
  }

  private createInternalError(host: ArgumentsHost): Observable<unknown> {
    const payload: RpcErrorPayload = {
      type: 'INTERNAL_ERROR',
      code: DomainExceptionCode.InternalServerError,
      errorsMessages: [new Extension('Internal server error', 'global')],
    };

    return super.catch(new RpcException(payload), host);
  }
}
