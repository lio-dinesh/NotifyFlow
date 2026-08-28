import { FastifyRequest, FastifyReply } from 'fastify';
import { webhookService } from '../services/webhookService.js';

export async function resendWebhookHandler(request: FastifyRequest, reply: FastifyReply) {
  const rawBody = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
  const result = await webhookService.handleResendWebhook(rawBody, request.headers);

  return reply.status(200).send({
    success: true,
    data: result,
  });
}

export async function gitHubWebhookHandler(request: FastifyRequest, reply: FastifyReply) {
  const rawBody = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
  const result = await webhookService.handleGitHubWebhook(rawBody, request.headers);

  return reply.status(200).send({
    success: true,
    data: result,
  });
}
