import type { Logger } from '@nestjs/common';

// Для письма «отправили и забыли»: сбой почты не должен ломать запрос
export const logOnError =
  (logger: Logger, action: string) => (error: unknown) =>
    logger.error(
      `${action} failed`,
      error instanceof Error ? error.stack : String(error),
    );
