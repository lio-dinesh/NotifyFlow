import { Worker, Job } from 'bullmq';
import { env } from '../config/env.js';
import { redisConnection } from '../config/redis.js';
import { prisma } from '../config/prisma.js';
import { resendService } from '../services/resendService.js';
import { logger } from '../utils/logger.js';
import { EmailJobData } from '../queues/emailQueue.js';
import { NotificationStatus } from '@notifyflow/shared-types';

export async function processNotificationJob(data: EmailJobData): Promise<void> {
  const startTime = Date.now();
  const { notificationId } = data;

  logger.info({ notificationId }, '[Worker] Processing notification job');

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification) {
    logger.error({ notificationId }, '[Worker] Notification record not found in database');
    return;
  }

  // Prevent invalid state transitions (e.g. already delivered or canceled)
  if (
    notification.status === NotificationStatus.SENT ||
    notification.status === NotificationStatus.DELIVERED ||
    notification.status === NotificationStatus.CANCELLED
  ) {
    logger.warn({ notificationId, status: notification.status }, '[Worker] Skipping job: Invalid state transition');
    return;
  }

  // State Transition: QUEUED/FAILED -> PROCESSING
  const currentAttempt = notification.attemptCount + 1;
  await prisma.notification.update({
    where: { id: notificationId },
    data: {
      status: NotificationStatus.PROCESSING,
      attemptCount: currentAttempt,
      processingAt: new Date(),
    },
  });

  try {
    const result = await resendService.sendEmail({
      to: notification.recipient,
      subject: notification.subject,
      html: notification.bodyHtml || `<p>${notification.bodyText || ''}</p>`,
      text: notification.bodyText || undefined,
    });

    const responseTimeMs = Date.now() - startTime;

    // State Transition: PROCESSING -> SENT
    await prisma.$transaction([
      prisma.notification.update({
        where: { id: notificationId },
        data: {
          status: NotificationStatus.SENT,
          providerMessageId: result.providerMessageId,
          sentAt: new Date(),
          errorCode: null,
          errorMessage: null,
        },
      }),
      prisma.deliveryAttempt.create({
        data: {
          notificationId,
          attemptNumber: currentAttempt,
          status: NotificationStatus.SENT,
          response: result.rawResponse as any,
          responseTimeMs,
        },
      }),
    ]);

    logger.info({ notificationId, providerId: result.providerMessageId, responseTimeMs }, '[Worker] Notification sent successfully');
  } catch (err: any) {
    const responseTimeMs = Date.now() - startTime;
    const isPermanent = currentAttempt >= notification.maxAttempts;
    const errorMsg = err.message || 'Email delivery failed';
    const errorCode = isPermanent ? 'MAX_RETRIES_EXCEEDED' : 'DELIVERY_TRANSIENT_ERROR';

    logger.error({ notificationId, attempt: currentAttempt, max: notification.maxAttempts, error: errorMsg }, '[Worker] Notification attempt failed');

    await prisma.$transaction([
      prisma.notification.update({
        where: { id: notificationId },
        data: {
          status: NotificationStatus.FAILED,
          errorCode,
          errorMessage: errorMsg,
          failedAt: new Date(),
        },
      }),
      prisma.deliveryAttempt.create({
        data: {
          notificationId,
          attemptNumber: currentAttempt,
          status: NotificationStatus.FAILED,
          error: errorMsg,
          responseTimeMs,
        },
      }),
    ]);

    // Rethrow to BullMQ if retryable so it schedules exponential backoff
    if (!isPermanent) {
      throw err;
    }
  }
}

export function startEmailWorker() {
  logger.info({ queueName: env.QUEUE_NAME }, '🚀 Starting NotifyFlow Background Email Worker');

  const worker = new Worker<EmailJobData>(
    env.QUEUE_NAME,
    async (job: Job<EmailJobData>) => {
      await processNotificationJob(job.data);
    },
    {
      connection: redisConnection,
      concurrency: 5,
    }
  );

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id, notificationId: job.data.notificationId }, '[Worker] Job completed');
  });

  worker.on('failed', (job, err) => {
    logger.error({ jobId: job?.id, error: err.message }, '[Worker] Job failed');
  });

  process.on('SIGTERM', async () => {
    logger.info('[Worker] Shutting down worker gracefully...');
    await worker.close();
  });

  return worker;
}

// Auto-run if executed directly as entrypoint
if (process.argv[1]?.includes('emailWorker')) {
  startEmailWorker();
}
