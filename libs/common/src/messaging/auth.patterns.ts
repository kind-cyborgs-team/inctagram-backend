export const AUTH_PATTERNS = {
  REGISTRATION: 'auth.registration',
  REGISTRATION_CONFIRMATION: 'auth.registrationConfirmation',
  REGISTRATION_EMAIL_RESENDING: 'auth.registrationEmailResending',
  VALIDATE_CREDENTIALS: 'auth.validateCredentials',
  LOGIN: 'auth.login',
  REFRESH_TOKENS: 'auth.refreshTokens',
  LOGOUT: 'auth.logout',
  ME: 'auth.me',
  PASSWORD_RECOVERY: 'auth.passwordRecovery',
  PASSWORD_RECOVERY_RESENDING: 'auth.passwordRecoveryResending',
  CHECK_RECOVERY_CODE: 'auth.checkRecoveryCode',
  NEW_PASSWORD: 'auth.newPassword',
} as const;
