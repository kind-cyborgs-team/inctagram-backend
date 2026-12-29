import {
  DomainException,
  DomainExceptionCode,
  Extension,
} from './domain-exception';

type PrismaKnownError = Error & {
  code: string;
  meta?: Record<string, unknown>;
};

function isPrismaKnownError(exception: unknown): exception is PrismaKnownError {
  if (!(exception instanceof Error)) {
    return false;
  }

  if (exception.name !== 'PrismaClientKnownRequestError') {
    return false;
  }

  return 'code' in exception && typeof exception.code === 'string';
}

function getUniqueField(meta?: Record<string, unknown>): string {
  const target = meta?.target;

  if (Array.isArray(target)) {
    const loginField = target.find(
      (field): field is string => field === 'login',
    );

    return loginField ?? 'global';
  }

  if (typeof target === 'string' && target.includes('login')) {
    return 'login';
  }

  return 'global';
}

export function mapPrismaException(exception: unknown): DomainException | null {
  if (!isPrismaKnownError(exception)) {
    return null;
  }

  switch (exception.code) {
    case 'P2002': {
      const field = getUniqueField(exception.meta);

      const message =
        field === 'login'
          ? 'User with this login already exists'
          : 'A record with these values already exists';

      return new DomainException({
        code: DomainExceptionCode.Conflict,
        message,
        errorsMessages: [new Extension(message, field)],
      });
    }

    case 'P2003': {
      const message = 'Related record does not exist';

      return new DomainException({
        code: DomainExceptionCode.BadRequest,
        message,
      });
    }

    case 'P2025': {
      const message = 'Requested resource was not found';

      return new DomainException({
        code: DomainExceptionCode.NotFound,
        message,
      });
    }

    default:
      return null;
  }
}
