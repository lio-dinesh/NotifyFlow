import { FastifyInstance } from 'fastify';
import { healthCheckHandler } from '../controllers/healthController.js';
import { loginHandler, listApiKeysHandler, createApiKeyHandler } from '../controllers/authController.js';
import {
  createNotificationHandler,
  getNotificationsHandler,
  getNotificationByIdHandler,
  retryNotificationHandler,
  deleteNotificationHandler,
} from '../controllers/notificationController.js';
import {
  listTemplatesHandler,
  getTemplateByIdHandler,
  createTemplateHandler,
  updateTemplateHandler,
  deleteTemplateHandler,
} from '../controllers/templateController.js';
import { resendWebhookHandler, gitHubWebhookHandler } from '../controllers/webhookController.js';
import { getOverviewStatsHandler, getDeliveryTrendStatsHandler, getSystemStatusHandler } from '../controllers/statsController.js';
import { authenticateRequest } from '../middleware/auth.js';

export async function registerRoutes(fastify: FastifyInstance) {
  // Global authentication preHandler hook
  fastify.addHook('onRequest', authenticateRequest);

  // 1. Health
  fastify.get('/api/health', healthCheckHandler);

  // 2. Authentication
  fastify.post('/api/auth/login', loginHandler);
  fastify.get('/api/auth/api-keys', listApiKeysHandler);
  fastify.post('/api/auth/api-keys', createApiKeyHandler);

  // 3. Notifications
  fastify.post('/api/notifications', createNotificationHandler);
  fastify.get('/api/notifications', getNotificationsHandler);
  fastify.get('/api/notifications/:id', getNotificationByIdHandler);
  fastify.post('/api/notifications/:id/retry', retryNotificationHandler);
  fastify.delete('/api/notifications/:id', deleteNotificationHandler);

  // 4. Email Templates
  fastify.get('/api/templates', listTemplatesHandler);
  fastify.get('/api/templates/:id', getTemplateByIdHandler);
  fastify.post('/api/templates', createTemplateHandler);
  fastify.put('/api/templates/:id', updateTemplateHandler);
  fastify.delete('/api/templates/:id', deleteTemplateHandler);

  // 5. Webhooks
  fastify.post('/api/webhooks/resend', resendWebhookHandler);
  fastify.post('/api/webhooks/github', gitHubWebhookHandler);

  // 6. Statistics & System Status
  fastify.get('/api/stats/overview', getOverviewStatsHandler);
  fastify.get('/api/stats/delivery', getDeliveryTrendStatsHandler);
  fastify.get('/api/admin/system-status', getSystemStatusHandler);
}
