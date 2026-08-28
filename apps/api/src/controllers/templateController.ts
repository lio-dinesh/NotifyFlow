import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../config/prisma.js';
import { createTemplateSchema, updateTemplateSchema } from '../schemas/notificationSchemas.js';
import { ValidationError, NotFoundError, ConflictError } from '../utils/errors.js';

export async function listTemplatesHandler(request: FastifyRequest, reply: FastifyReply) {
  const templates = await prisma.emailTemplate.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return reply.send({ success: true, data: templates });
}

export async function getTemplateByIdHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const template = await prisma.emailTemplate.findFirst({
    where: { OR: [{ id }, { slug: id }] },
  });

  if (!template) {
    throw new NotFoundError(`Email template '${id}' not found`);
  }

  return reply.send({ success: true, data: template });
}

export async function createTemplateHandler(request: FastifyRequest, reply: FastifyReply) {
  const parseResult = createTemplateSchema.safeParse(request.body);
  if (!parseResult.success) {
    throw new ValidationError('Invalid template format payload', parseResult.error.format());
  }

  const { slug, name, subject, htmlTemplate, textTemplate, variables, isActive } = parseResult.data;

  const existing = await prisma.emailTemplate.findUnique({ where: { slug } });
  if (existing) {
    throw new ConflictError(`Template with slug '${slug}' already exists`);
  }

  const template = await prisma.emailTemplate.create({
    data: {
      slug,
      name,
      subject,
      htmlTemplate,
      textTemplate,
      variables: variables || [],
      isActive: isActive ?? true,
    },
  });

  return reply.status(201).send({ success: true, data: template });
}

export async function updateTemplateHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const parseResult = updateTemplateSchema.safeParse(request.body);

  if (!parseResult.success) {
    throw new ValidationError('Invalid update template payload', parseResult.error.format());
  }

  const template = await prisma.emailTemplate.findUnique({ where: { id } });
  if (!template) {
    throw new NotFoundError(`Template '${id}' not found`);
  }

  const updated = await prisma.emailTemplate.update({
    where: { id },
    data: parseResult.data as any,
  });

  return reply.send({ success: true, data: updated });
}

export async function deleteTemplateHandler(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const template = await prisma.emailTemplate.findUnique({ where: { id } });
  if (!template) throw new NotFoundError(`Template '${id}' not found`);

  await prisma.emailTemplate.delete({ where: { id } });
  return reply.send({ success: true, data: { id, message: 'Template deleted successfully' } });
}
