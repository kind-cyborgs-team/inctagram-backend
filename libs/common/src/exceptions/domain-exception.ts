export enum DomainExceptionCode {
  // Common
  NotFound = 1,
  BadRequest = 2,
  InternalServerError = 3,
  Forbidden = 4,
  ValidationError = 5,
  Conflict = 6,

  // Auth
  Unauthorized = 11,
  EmailNotConfirmed = 12,
  ConfirmationCodeExpired = 13,
  PasswordRecoveryCodeExpired = 14,
}

export class Extension {
  constructor(
    public message: string,
    public field: string,
  ) {}
}

export class DomainException extends Error {
  public readonly code: DomainExceptionCode;
  public readonly errorsMessages: Extension[];

  constructor(errorInfo: {
    code: DomainExceptionCode;
    message: string;
    errorsMessages?: Extension[];
  }) {
    super(errorInfo.message);

    this.name = DomainException.name;
    this.code = errorInfo.code;

    this.errorsMessages = errorInfo.errorsMessages?.length
      ? errorInfo.errorsMessages
      : [new Extension(errorInfo.message, 'global')];

    Error.captureStackTrace?.(this, DomainException);
  }
}

export type ErrorResponseBody = {
  errorsMessages: Extension[];
};
