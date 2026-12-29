import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

import { createTransport } from 'nodemailer';
import type { Transporter } from 'nodemailer';

import { CoreConfig } from '@app/common/core';

import { MailService } from './mail.service';

const CONFIRM_EMAIL_PATH = '/auth/confirm-email';
const NEW_PASSWORD_PATH = '/auth/create-new-password';

@Injectable()
export class NodemailerMailService extends MailService implements OnModuleInit {
  private readonly logger = new Logger(NodemailerMailService.name);

  private readonly transporter: Transporter | null;

  constructor(private readonly config: CoreConfig) {
    super();

    if (!config.smtpHost) {
      if (config.isProduction) {
        throw new Error('SMTP_HOST is not configured');
      }

      this.logger.warn('SMTP is not configured. Emails will not be sent.');

      this.transporter = null;
      return;
    }

    if (!config.smtpUser || !config.smtpPass) {
      throw new Error('SMTP_USER and SMTP_PASS must be configured');
    }

    this.transporter = createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpPort === 465,
      auth: {
        user: config.smtpUser,
        pass: config.smtpPass,
      },
    });
  }

  async onModuleInit(): Promise<void> {
    if (!this.transporter) {
      return;
    }

    try {
      await this.transporter.verify();

      this.logger.log('SMTP connection established successfully');
    } catch (error) {
      this.logger.error(
        'SMTP connection verification failed',
        error instanceof Error ? error.stack : String(error),
      );

      throw new Error('Unable to establish SMTP connection');
    }
  }

  async sendEmailConfirmation(email: string, code: string): Promise<void> {
    const link = this.buildLink(CONFIRM_EMAIL_PATH, code);

    await this.sendMail({
      to: email,
      subject: 'Confirm your Inctagram account',
      text: [
        'Thank you for signing up!',
        'Please confirm your email address using the following link:',
        link,
      ].join('\n\n'),
      html: `
        <h2>Welcome to Inctagram!</h2>
        <p>Thank you for signing up.</p>
        <p>Please confirm your email address:</p>
        <p>
          <a href="${this.escapeHtml(link)}">
            Confirm email
          </a>
        </p>
      `,
    });
  }

  async sendPasswordRecovery(email: string, code: string): Promise<void> {
    const link = this.buildLink(NEW_PASSWORD_PATH, code);

    await this.sendMail({
      to: email,
      subject: 'Inctagram password recovery',
      text: [
        'You requested a password reset.',
        'Follow the link below to create a new password:',
        link,
      ].join('\n\n'),
      html: `
        <h2>Password recovery</h2>
        <p>You requested a password reset.</p>
        <p>Follow the link below to create a new password:</p>
        <p>
          <a href="${this.escapeHtml(link)}">
            Reset password
          </a>
        </p>
      `,
    });
  }

  private buildLink(path: string, code: string): string {
    const url = new URL(path, this.config.frontendUrl);

    url.searchParams.set('code', code);

    return url.toString();
  }

  private async sendMail(params: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(
        `Email was not sent because SMTP is not configured. Recipient: ${params.to}`,
      );

      return;
    }

    const result = await this.transporter.sendMail({
      from: this.config.mailFrom,
      ...params,
    });

    this.logger.log(`Email sent successfully. Message ID: ${result.messageId}`);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
