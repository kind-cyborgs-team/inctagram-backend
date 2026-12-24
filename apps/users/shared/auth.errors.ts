import {
  DomainExceptionCode as Code,
  DomainException,
  Extension,
} from '@app/common/exceptions';

const fail = (code: Code, message: string, field: string) =>
  new DomainException({
    code,
    message,
    errorsMessages: [new Extension(message, field)],
  });

export const authErrors = {
  unauthorized: () =>
    new DomainException({ code: Code.Unauthorized, message: 'Unauthorized' }),
  invalidCredentials: () =>
    fail(Code.BadRequest, 'Invalid password or email', 'password'),
  emailNotConfirmed: () =>
    fail(Code.EmailNotConfirmed, 'Email is not confirmed', 'email'),
  userBlocked: () => fail(Code.BadRequest, 'User is blocked', 'email'),
  userNotFound: () =>
    fail(Code.BadRequest, "User with this email doesn't exist", 'email'),
  emailAlreadyConfirmed: () =>
    fail(Code.BadRequest, 'Email is already confirmed', 'email'),
  confirmationCodeInvalid: () =>
    fail(Code.BadRequest, 'Confirmation code is incorrect', 'confirmationCode'),
  confirmationCodeExpired: () =>
    fail(
      Code.ConfirmationCodeExpired,
      'Looks like the verification link has expired...',
      'confirmationCode',
    ),
  recoveryCodeInvalid: () =>
    fail(
      Code.PasswordRecoveryCodeExpired,
      'Recovery code is incorrect, expired or already applied',
      'recoveryCode',
    ),
  sessionNotFound: () =>
    new DomainException({ code: Code.NotFound, message: 'Session not found' }),
  sessionForbidden: () =>
    new DomainException({
      code: Code.Forbidden,
      message: 'You can only terminate your own sessions',
    }),

  alreadyRegistered(taken: { email: boolean; userName: boolean }) {
    const errors: Extension[] = [];

    if (taken.email) {
      errors.push(
        new Extension('User with this email is already registered', 'email'),
      );
    }
    if (taken.userName) {
      errors.push(
        new Extension(
          'User with this userName is already registered',
          'userName',
        ),
      );
    }

    return new DomainException({
      code: Code.BadRequest,
      message: errors[0]?.message ?? 'User is already registered',
      errorsMessages: errors,
    });
  },
};
