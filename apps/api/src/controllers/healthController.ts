import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../config/prisma.js';
import { emailQueue } from '../queues/emailQueue.js';

export async function healthCheckHandler(request: FastifyRequest, reply: FastifyReply) {
  let isDbHealthy = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    isDbHealthy = true;
  } catch (err) {
    isDbHealthy = false;
  }

  const queueMetrics = await emailQueue.getQueueMetrics();
  const isRedisHealthy = queueMetrics.isConnected;

  return reply.status(200).send({
    status: isDbHealthy && isRedisHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: {
      api: 'healthy',
      database: isDbHealthy ? 'healthy' : 'unhealthy (offline/mock mode)',
      redis: isRedisHealthy ? 'healthy' : 'degraded (offline/mock mode)',
      worker: isRedisHealthy ? 'healthy' : 'degraded (offline/mock mode)',
    },
  });
}
