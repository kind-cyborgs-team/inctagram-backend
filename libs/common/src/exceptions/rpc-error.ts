import { DomainExceptionCode, Extension } from './domain-exception';

export type RpcErrorPayload = {
  type: 'DOMAIN_ERROR' | 'INTERNAL_ERROR';
  code: DomainExceptionCode | null;
  errorsMessages: Extension[];
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isExtension(value: unknown): value is Extension {
  return (
    isObject(value) &&
    typeof value.message === 'string' &&
    typeof value.field === 'string'
  );
}

export function isRpcErrorPayload(value: unknown): value is RpcErrorPayload {
  if (!isObject(value)) {
    return false;
  }

  if (value.type !== 'DOMAIN_ERROR' && value.type !== 'INTERNAL_ERROR') {
    return false;
  }

  if (value.code !== null && typeof value.code !== 'number') {
    return false;
  }

  return (
    Array.isArray(value.errorsMessages) &&
    value.errorsMessages.every(isExtension)
  );
}
