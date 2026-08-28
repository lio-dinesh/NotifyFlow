import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../config/prisma.js';
import { emailQueue } from '../queues/emailQueue.js';
import { NotificationStatus } from '@notifyflow/shared-types';

export async function getOverviewStatsHandler(request: FastifyRequest, reply: FastifyReply) {
  const [
    totalNotifications,
    queued,
    processing,
    sent,
    delivered,
    failed,
    bounced,
    complained,
    queueMetrics,
  ] = await Promise.all([
    prisma.notification.count(),
    prisma.notification.count({ where: { status: NotificationStatus.QUEUED } }),
    prisma.notification.count({ where: { status: NotificationStatus.PROCESSING } }),
    prisma.notification.count({ where: { status: NotificationStatus.SENT } }),
    prisma.notification.count({ where: { status: NotificationStatus.DELIVERED } }),
    prisma.notification.count({ where: { status: NotificationStatus.FAILED } }),
    prisma.notification.count({ where: { status: NotificationStatus.BOUNCED } }),
    prisma.notification.count({ where: { status: NotificationStatus.COMPLAINED } }),
    emailQueue.getQueueMetrics(),
  ]);

  const completedTotal = sent + delivered;
  const deliveryRate = totalNotifications > 0 ? Number(((completedTotal / totalNotifications) * 100).toFixed(1)) : 100.0;
  const failureRate = totalNotifications > 0 ? Number((((failed + bounced) / totalNotifications) * 100).toFixed(1)) : 0.0;

  return reply.send({
    success: true,
    data: {
      totalNotifications,
      queued,
      processing,
      sent,
      delivered,
      failed,
      bounced,
      complained,
      deliveryRate,
      failureRate,
      queueDepth: queueMetrics.waiting + queueMetrics.active,
      workerCount: 5,
      workerStatus: queueMetrics.isConnected ? 'healthy' : 'degraded',
    },
  });
}

export async function getDeliveryTrendStatsHandler(request: FastifyRequest, reply: FastifyReply) {
  const days = 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - (days - 1));
  startDate.setHours(0, 0, 0, 0);

  const notifications = await prisma.notification.findMany({
    where: {
      createdAt: { gte: startDate },
    },
    select: {
      status: true,
      createdAt: true,
    },
  });

  const statsMap: Record<string, { sent: number; delivered: number; failed: number; bounced: number }> = {};

  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    statsMap[dateStr] = { sent: 0, delivered: 0, failed: 0, bounced: 0 };
  }

  for (const n of notifications) {
    const dateStr = n.createdAt.toISOString().split('T')[0];
    if (statsMap[dateStr]) {
      if (n.status === NotificationStatus.SENT) statsMap[dateStr].sent++;
      else if (n.status === NotificationStatus.DELIVERED) statsMap[dateStr].delivered++;
      else if (n.status === NotificationStatus.FAILED) statsMap[dateStr].failed++;
      else if (n.status === NotificationStatus.BOUNCED) statsMap[dateStr].bounced++;
    }
  }

  const result = Object.entries(statsMap).map(([date, counts]) => ({
    date,
    ...counts,
  }));

  return reply.send({
    success: true,
    data: result,
  });
}

export async function getSystemStatusHandler(request: FastifyRequest, reply: FastifyReply) {
  const queueMetrics = await emailQueue.getQueueMetrics();
  const dbStatus = await prisma.$queryRaw`SELECT 1 as alive`
    .then(() => true)
    .catch(() => false);

  return reply.send({
    success: true,
    data: {
      timestamp: new Date().toISOString(),
      services: {
        api: 'healthy',
        database: dbStatus ? 'healthy' : 'unhealthy',
        redis: queueMetrics.isConnected ? 'healthy' : 'degraded',
        worker: queueMetrics.isConnected ? 'healthy' : 'degraded',
      },
      queue: queueMetrics,
    },
  });
}
