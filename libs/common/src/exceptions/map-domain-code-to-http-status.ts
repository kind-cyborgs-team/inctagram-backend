import { HttpStatus } from '@nestjs/common';

import { DomainExceptionCode } from './domain-exception';

export function mapDomainCodeToHttpStatus(
  code: DomainExceptionCode,
): HttpStatus {
  switch (code) {
    case DomainExceptionCode.NotFound:
      return HttpStatus.NOT_FOUND;

    case DomainExceptionCode.BadRequest:
    case DomainExceptionCode.ValidationError:
    case DomainExceptionCode.EmailNotConfirmed:
    case DomainExceptionCode.ConfirmationCodeExpired:
    case DomainExceptionCode.PasswordRecoveryCodeExpired:
      return HttpStatus.BAD_REQUEST;

    case DomainExceptionCode.Conflict:
      return HttpStatus.CONFLICT;

    case DomainExceptionCode.Forbidden:
      return HttpStatus.FORBIDDEN;

    case DomainExceptionCode.Unauthorized:
      return HttpStatus.UNAUTHORIZED;

    case DomainExceptionCode.InternalServerError:
    default:
      return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
