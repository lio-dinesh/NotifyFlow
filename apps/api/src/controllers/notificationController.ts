import { FastifyRequest, FastifyReply } from 'fastify';
import { notificationService } from '../services/notificationService.js';
import { createNotificationSchema, queryNotificationSchema } from '../schemas/notificationSchemas.js';
import { ValidationError } from '../utils/errors.js';

export async function createNotificationHandler(request: FastifyRequest, reply: FastifyReply) {
  const result = createNotificationSchema.safeParse(request.body);
  if (!result.success) {
    throw new ValidationError('Validation failed for notification payload', result.error.format());
  }

  const notification = await notificationService.createNotification(result.data as any);
  return reply.status(202).send({
    success: true,
    data: notification,
  });
}

export async function getNotificationsHandler(request: FastifyRequest, reply: FastifyReply) {
  const queryResult = queryNotificationSchema.safeParse(request.query);
  const params = queryResult.success ? queryResult.data : {};

  const result = await notificationService.getNotifications(params);
  return reply.send({
    success: true,
    data: result.items,
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
}

export async function getNotificationByIdHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const notification = await notificationService.getNotificationById(id);
  return reply.send({
    success: true,
    data: notification,
  });
}

export async function retryNotificationHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const updated = await notificationService.retryNotification(id);
  return reply.send({
    success: true,
    data: {
      notificationId: updated.id,
      status: updated.status,
      message: 'Notification queued for retry',
    },
  });
}

export async function deleteNotificationHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const cancelled = await notificationService.cancelNotification(id);
  return reply.send({
    success: true,
    data: {
      notificationId: cancelled.id,
      status: cancelled.status,
      message: 'Notification cancelled successfully',
    },
  });
}
