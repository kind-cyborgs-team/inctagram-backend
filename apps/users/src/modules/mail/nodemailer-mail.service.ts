import { Injectable, Logger } from '@nestjs/common';

import { createTransport } from 'nodemailer';
import type { Transporter } from 'nodemailer';

import { CoreConfig } from '@app/common/core';

import { MailService } from './mail.service';

// Роуты страниц фронта: поправьте под реальные
const CONFIRM_EMAIL_PATH = '/auth/confirm-email';
const NEW_PASSWORD_PATH = '/auth/create-new-password';

@Injectable()
export class NodemailerMailService extends MailService {
  private readonly logger = new Logger(NodemailerMailService.name);
  private readonly transporter: Transporter | null;

  constructor(private readonly config: CoreConfig) {
    super();

    if (!config.smtpHost) {
      if (config.isProduction) {
        throw new Error('SMTP_HOST is not configured');
      }
      this.logger.warn('SMTP is not configured: emails are only logged');
    }

    this.transporter = config.smtpHost
      ? createTransport({
          host: config.smtpHost,
          port: config.smtpPort,
          secure: config.smtpPort === 465,
          auth: config.smtpUser
            ? { user: config.smtpUser, pass: config.smtpPass }
            : undefined,
        })
      : null;
  }

  sendEmailConfirmation(email: string, code: string): Promise<void> {
    return this.send(
      email,
      'Confirm your email',
      'Thank you for signing up! Follow the link to confirm your email:',
      this.buildLink(CONFIRM_EMAIL_PATH, code),
    );
  }

  sendPasswordRecovery(email: string, code: string): Promise<void> {
    return this.send(
      email,
      'Password recovery',
      'Follow the link to create a new password:',
      this.buildLink(NEW_PASSWORD_PATH, code),
    );
  }

  private buildLink(path: string, code: string): string {
    const base = this.config.frontendUrl.replace(/\/$/, '');

    return `${base}${path}?code=${encodeURIComponent(code)}`;
  }

  private async send(
    to: string,
    subject: string,
    text: string,
    link: string,
  ): Promise<void> {
    if (!this.transporter) {
      this.logger.log(`[DEV MAIL] to=${to} subject="${subject}" link=${link}`);

      return;
    }

    await this.transporter.sendMail({
      from: this.config.mailFrom,
      to,
      subject,
      text: `${text}\n${link}`,
      html: `<p>${text}</p><p><a href="${link}">${link}</a></p>`,
    });
  }
}
