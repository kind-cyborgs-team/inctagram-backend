import { HttpStatus } from '@nestjs/common';

import { NEVER, TimeoutError, firstValueFrom, timeout } from 'rxjs';

import { DomainExceptionCode, Extension } from './domain-exception';
import { mapRpcErrorToHttpException } from './rpc-exception.mapper';

async function createTimeoutError(): Promise<unknown> {
  try {
    await firstValueFrom(NEVER.pipe(timeout({ first: 1 })));
  } catch (error) {
    return error;
  }

  throw new Error('Expected the timeout operator to fail');
}

describe('mapRpcErrorToHttpException', () => {
  it('maps a domain RPC error to the matching HTTP status', () => {
    const exception = mapRpcErrorToHttpException({
      type: 'DOMAIN_ERROR',
      code: DomainExceptionCode.NotFound,
      errorsMessages: [new Extension('User not found', 'global')],
    });

    expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(exception.getResponse()).toEqual({
      errorsMessages: [new Extension('User not found', 'global')],
    });
  });

  it('maps a timeout to 503', async () => {
    const error = await createTimeoutError();

    expect(error).toBeInstanceOf(TimeoutError);

    const exception = mapRpcErrorToHttpException(error);

    expect(exception.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
  });

  it('maps a refused connection to 503', () => {
    const exception = mapRpcErrorToHttpException({ code: 'ECONNREFUSED' });

    expect(exception.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
  });

  it('maps an unexpected payload to 500', () => {
    const exception = mapRpcErrorToHttpException(new Error('boom'));

    expect(exception.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
  });
});
