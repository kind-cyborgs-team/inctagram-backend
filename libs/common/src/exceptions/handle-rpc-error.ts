import { OperatorFunction, catchError, pipe, throwError, timeout } from 'rxjs';

import { mapRpcErrorToHttpException } from './rpc-exception.mapper';

const RPC_TIMEOUT_MS = 25_000;

export function handleRpcError<T>(): OperatorFunction<T, T> {
  return pipe(
    timeout(RPC_TIMEOUT_MS),
    catchError((error: unknown) =>
      throwError(() => mapRpcErrorToHttpException(error)),
    ),
  );
}
