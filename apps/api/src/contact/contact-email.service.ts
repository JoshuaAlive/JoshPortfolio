import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ContactNotificationPayload {
  messageId: string;
  senderName: string;
  senderEmail: string;
  company?: string | null;
  subject: string;
  message: string;
}

@Injectable()
export class ContactEmailService {
  private readonly logger = new Logger(ContactEmailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendOwnerNotification(payload: ContactNotificationPayload): Promise<boolean> {
    const apiKey = this.config.get<string>('RESEND_API_KEY')?.trim();
    const toEmail = this.config.get<string>('CONTACT_NOTIFICATION_TO')?.trim();
    const fromEmail =
      this.config.get<string>('CONTACT_FROM_EMAIL')?.trim() ??
      'Portfolio Contact <onboarding@resend.dev>';

    if (!apiKey || !toEmail) {
      this.logger.warn(
        `Email notification skipped for message ${payload.messageId}: RESEND_API_KEY or CONTACT_NOTIFICATION_TO not configured.`,
      );
      return false;
    }

    const textBody = [
      `New portfolio contact message from ${payload.senderName} (${payload.senderEmail})`,
      payload.company ? `Company: ${payload.company}` : null,
      `Subject: ${payload.subject}`,
      '',
      payload.message,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: payload.senderEmail,
          subject: `[Portfolio] ${payload.subject}`,
          text: textBody,
        }),
      });

      if (!response.ok) {
        const body = await response.text();
        this.logger.error(`Resend API error (${response.status}): ${body}`);
        return false;
      }

      return true;
    } catch (error) {
      this.logger.error('Failed to send contact email notification', error);
      return false;
    }
  }
}
