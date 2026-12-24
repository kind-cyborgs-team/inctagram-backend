export type UserRecord = {
  id: string;
  userName: string;
  email: string;
  passwordHash: string | null; // null у OAuth-пользователей
  isEmailConfirmed: boolean;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

// Одноразовый код: в БД только хэш, сам код уходит в письмо
export type CodeData = { codeHash: string; expiresAt: Date };

export type EmailConfirmationRecord = CodeData & { userId: string };

export type PasswordRecoveryRecord = CodeData & {
  userId: string;
  usedAt: Date | null;
};
