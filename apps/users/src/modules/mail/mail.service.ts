// Ссылку (FRONTEND_URL + код) собирает реализация, а не вызывающий код
export abstract class MailService {
  abstract sendEmailConfirmation(email: string, code: string): Promise<void>;
  abstract sendPasswordRecovery(email: string, code: string): Promise<void>;
}
