import { Queue } from 'bullmq';
import { env } from '../config/env.js';
import { redisConnection } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export interface EmailJobData {
  notificationId: string;
  recipient: string;
  subject: string;
  bodyHtml?: string;
  bodyText?: string;
  templateId?: string;
  attemptNumber?: number;
}

export class EmailQueue {
  private queue: Queue<EmailJobData> | null = null;
  private isInitialized = false;

  constructor() {
    try {
      this.queue = new Queue<EmailJobData>(env.QUEUE_NAME, {
        connection: redisConnection,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000, // 2s, 4s, 8s
          },
          removeOnComplete: { count: 1000 },
          removeOnFail: { count: 5000 },
        },
      });
      this.isInitialized = true;
      logger.info({ queueName: env.QUEUE_NAME }, '[EmailQueue] BullMQ queue initialized');
    } catch (err: any) {
      logger.warn({ error: err.message }, '[EmailQueue] Failed to initialize BullMQ queue (Redis connection issue)');
    }
  }

  public async addEmailJob(data: EmailJobData, delayMs?: number): Promise<string> {
    const jobId = `job_${data.notificationId}_${Date.now()}`;
    if (this.queue && this.isInitialized) {
      try {
        const job = await this.queue.add('send-email', data, {
          jobId,
          delay: delayMs || 0,
        });
        logger.info({ jobId: job.id, notificationId: data.notificationId }, '[EmailQueue] Added job to BullMQ queue');
        return job.id || jobId;
      } catch (err: any) {
        logger.error({ error: err.message, notificationId: data.notificationId }, '[EmailQueue] Failed adding job to BullMQ, falling back to direct mock job');
      }
    }
    return jobId;
  }

  public async getQueueMetrics() {
    if (this.queue && this.isInitialized) {
      try {
        const [waiting, active, completed, failed, delayed] = await Promise.all([
          this.queue.getWaitingCount(),
          this.queue.getActiveCount(),
          this.queue.getCompletedCount(),
          this.queue.getFailedCount(),
          this.queue.getDelayedCount(),
        ]);
        return { waiting, active, completed, failed, delayed, isConnected: true };
      } catch (err) {
        return { waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0, isConnected: false };
      }
    }
    return { waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0, isConnected: false };
  }
}

export const emailQueue = new EmailQueue();
