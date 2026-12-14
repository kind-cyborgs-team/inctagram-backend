import { OperatorFunction, catchError } from 'rxjs';

import { mapRpcErrorToHttpException } from './rpc-exception.mapper';

export function handleRpcError<T>(): OperatorFunction<T, T> {
  return catchError((error: unknown) => {
    throw mapRpcErrorToHttpException(error);
  });
}
