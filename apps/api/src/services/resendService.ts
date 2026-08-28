import { Resend } from 'resend';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { ProviderError } from '../utils/errors.js';

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
}

export interface SendEmailResult {
  providerMessageId: string;
  status: 'SENT' | 'SIMULATED';
  timestamp: string;
  rawResponse?: any;
}

export class ResendService {
  private resendClient: Resend | null = null;
  private isMockMode: boolean;

  constructor() {
    this.isMockMode = !env.RESEND_API_KEY || env.RESEND_API_KEY === 're_mock_key' || env.RESEND_API_KEY.startsWith('re_mock');
    if (!this.isMockMode) {
      this.resendClient = new Resend(env.RESEND_API_KEY);
      logger.info('[ResendService] Initialized with real Resend API credentials');
    } else {
      logger.info('[ResendService] Initialized in SIMULATED MOCK MODE (re_mock_key)');
    }
  }

  public async sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
    const fromAddress = options.from || `${env.DEFAULT_FROM_NAME} <${env.DEFAULT_FROM_EMAIL}>`;
    const recipients = Array.isArray(options.to) ? options.to.join(', ') : options.to;

    logger.info({ recipient: recipients, subject: options.subject, isMock: this.isMockMode }, '[ResendService] Preparing to deliver email');

    if (this.isMockMode || !this.resendClient) {
      // Simulate real network delay (200ms)
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Simulate rare transient failure if email contains 'fail' (for testing retry mechanism)
      if (typeof recipients === 'string' && recipients.includes('transient-fail@test.com')) {
        logger.warn({ recipient: recipients }, '[ResendService] Simulated transient provider error');
        throw new ProviderError('Simulated Resend API Rate Limit (429 Too Many Requests)');
      }

      const mockId = `msg_sim_${Math.random().toString(36).substring(2, 10)}${Date.now()}`;
      logger.info({ mockId, recipient: recipients }, '[ResendService] Email simulated successfully via Mock Resend provider');

      return {
        providerMessageId: mockId,
        status: 'SIMULATED',
        timestamp: new Date().toISOString(),
        rawResponse: { id: mockId, simulated: true, recipient: recipients },
      };
    }

    try {
      const response = await this.resendClient.emails.send({
        from: fromAddress,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || undefined,
        reply_to: options.replyTo,
        cc: options.cc,
        bcc: options.bcc,
      });

      if (response.error) {
        logger.error({ error: response.error }, '[ResendService] Resend API returned error');
        throw new ProviderError(`Resend Delivery Failed: ${response.error.message}`, response.error);
      }

      const messageId = response.data?.id || `msg_${Date.now()}`;
      logger.info({ messageId, recipient: recipients }, '[ResendService] Email delivered successfully via Resend API');

      return {
        providerMessageId: messageId,
        status: 'SENT',
        timestamp: new Date().toISOString(),
        rawResponse: response.data,
      };
    } catch (err: any) {
      if (err instanceof ProviderError) throw err;
      logger.error({ error: err.message }, '[ResendService] Unexpected exception sending email via Resend');
      throw new ProviderError(`Resend API Exception: ${err.message}`, err);
    }
  }
}

export const resendService = new ResendService();
