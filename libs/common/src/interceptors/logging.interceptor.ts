import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';

import { Observable, catchError, finalize, throwError } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startedAt = Date.now();
    const contextType = context.getType<string>();
    const controller = context.getClass().name;
    const handler = context.getHandler().name;
    const httpRequest =
      contextType === 'http'
        ? context.switchToHttp().getRequest<{ method?: string; url?: string }>()
        : undefined;
    const httpLabel =
      httpRequest?.method && httpRequest.url
        ? `${httpRequest.method} ${httpRequest.url} `
        : '';
    const requestId = `${httpLabel}${contextType}:${controller}.${handler}`;

    this.logger.log(`[${requestId}] Request started`);

    let failed = false;

    return next.handle().pipe(
      catchError((error: unknown) => {
        failed = true;

        const message = error instanceof Error ? error.message : String(error);

        const stack = error instanceof Error ? error.stack : undefined;

        this.logger.error(`[${requestId}] Request failed: ${message}`, stack);

        return throwError(() => error);
      }),
      finalize(() => {
        const duration = Date.now() - startedAt;

        this.logger.log(
          `[${requestId}] Request ${failed ? 'failed' : 'completed'} in ${duration}ms`,
        );
      }),
    );
  }
}
