import crypto from 'crypto';
import { Webhook } from 'svix';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { notificationService } from './notificationService.js';
import { AuthenticationError, ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
import { NotificationStatus } from '@notifyflow/shared-types';

export class WebhookService {
  /**
   * Process incoming Resend Webhook Event
   */
  public async handleResendWebhook(rawBody: string, headers: Record<string, string | string[] | undefined>) {
    let payload: any;
    let eventId: string;
    let eventType: string;

    // Verify webhook signature if RESEND_WEBHOOK_SECRET is set
    const svixId = headers['svix-id'] as string;
    const svixTimestamp = headers['svix-timestamp'] as string;
    const svixSignature = headers['svix-signature'] as string;

    if (env.RESEND_WEBHOOK_SECRET && env.RESEND_WEBHOOK_SECRET !== 'whsec_mock_resend_secret_key_12345' && svixId) {
      try {
        const wh = new Webhook(env.RESEND_WEBHOOK_SECRET);
        payload = wh.verify(rawBody, {
          'svix-id': svixId,
          'svix-timestamp': svixTimestamp,
          'svix-signature': svixSignature,
        });
      } catch (err: any) {
        logger.error({ error: err.message }, '[WebhookService] Resend Svix signature verification failed');
        throw new AuthenticationError('Invalid webhook signature');
      }
    } else {
      payload = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
    }

    eventId = payload.id || svixId || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    eventType = payload.type || 'email.delivered';

    logger.info({ eventId, eventType }, '[WebhookService] Processing Resend webhook event');

    // Check Idempotency
    try {
      const existing = await prisma.webhookEvent.findUnique({ where: { eventId } });
      if (existing) {
        logger.info({ eventId }, '[WebhookService] Webhook event already processed (idempotent skip)');
        return { status: 'IDEMPOTENT_SKIPPED', eventId };
      }
    } catch (err) {}

    // Record Event in DB
    try {
      const webhookRecord = await prisma.webhookEvent.create({
        data: {
          provider: 'resend',
          eventId,
          eventType,
          payload: payload as any,
          status: 'PROCESSING',
        },
      });
    } catch (err) {}

    return { status: 'PROCESSED', eventId };
  }

  /**
   * Verify and process incoming GitHub Webhook Event
   */
  public async handleGitHubWebhook(rawBody: string, headers: Record<string, string | string[] | undefined>) {
    const signature = headers['x-hub-signature-256'] as string;
    const eventType = (headers['x-github-event'] as string) || 'push';
    const deliveryId = (headers['x-github-delivery'] as string) || `gh_del_${Date.now()}`;

    // 1. Verify HMAC SHA256 Signature
    if (env.GITHUB_WEBHOOK_SECRET && env.GITHUB_WEBHOOK_SECRET !== 'ghsec_mock_github_secret_key_12345' && signature) {
      const expectedSignature = 'sha256=' + crypto.createHmac('sha256', env.GITHUB_WEBHOOK_SECRET).update(rawBody).digest('hex');
      if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
        logger.error('[WebhookService] GitHub signature verification failed');
        throw new AuthenticationError('Invalid GitHub webhook signature');
      }
    }

    // 2. Check Idempotency
    try {
      const existing = await prisma.gitHubEvent.findUnique({ where: { deliveryId } });
      if (existing) {
        logger.info({ deliveryId }, '[WebhookService] GitHub delivery ID already processed');
        return { status: 'IDEMPOTENT_SKIPPED', deliveryId };
      }
    } catch (err) {}

    const payload = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
    const repository = payload.repository?.full_name || 'unknown/repo';
    const sender = payload.sender?.login || 'github-user';

    logger.info({ eventType, deliveryId, repository, sender }, '[WebhookService] Processing GitHub webhook');

    // 3. Construct Notification details based on event type
    let summary = '';
    let actionUrl = payload.repository?.html_url || 'https://github.com';
    const recipientEmail = env.ADMIN_EMAIL;

    if (eventType === 'push') {
      const commitsCount = payload.commits?.length || 0;
      const ref = payload.ref || 'refs/heads/main';
      summary = `Pushed ${commitsCount} commit(s) to ${ref}.\nHead commit: "${payload.head_commit?.message || 'No message'}"`;
      actionUrl = payload.compare || actionUrl;
    } else if (eventType === 'pull_request') {
      const action = payload.action || 'opened';
      const prTitle = payload.pull_request?.title || 'Pull Request';
      summary = `Pull Request #${payload.pull_request?.number} ${action}: "${prTitle}"`;
      actionUrl = payload.pull_request?.html_url || actionUrl;
    } else if (eventType === 'issues') {
      const action = payload.action || 'opened';
      const issueTitle = payload.issue?.title || 'Issue';
      summary = `Issue #${payload.issue?.number} ${action}: "${issueTitle}"`;
      actionUrl = payload.issue?.html_url || actionUrl;
    } else if (eventType === 'release') {
      const releaseName = payload.release?.name || payload.release?.tag_name || 'Release';
      summary = `New release published: ${releaseName}`;
      actionUrl = payload.release?.html_url || actionUrl;
    } else {
      summary = `GitHub Event [${eventType}] received for repository ${repository}`;
    }

    // 4. Create Notification using template
    const notificationResult = await notificationService.createNotification({
      recipient: recipientEmail,
      subject: `GitHub Event [${eventType}]: ${repository}`,
      bodyHtml: `<p>${summary}</p>`,
      metadata: {
        source: 'github-webhook',
        deliveryId,
        eventType,
      },
    });

    // 5. Store GitHub Event log
    try {
      await prisma.gitHubEvent.create({
        data: {
          eventType,
          deliveryId,
          repository,
          sender,
          payload: payload as any,
          notificationId: notificationResult.notificationId,
        },
      });
    } catch (err) {}

    return {
      status: 'PROCESSED',
      deliveryId,
      notificationId: notificationResult.notificationId,
    };
  }
}

export const webhookService = new WebhookService();
