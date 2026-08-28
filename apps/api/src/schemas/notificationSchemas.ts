import { z } from 'zod';

export const createNotificationSchema = z
  .object({
    recipient: z.string().email('Invalid email recipient address'),
    subject: z.string().optional(),
    bodyHtml: z.string().optional(),
    bodyText: z.string().optional(),
    templateId: z.string().optional(),
    variables: z.record(z.any()).optional(),
    metadata: z.record(z.any()).optional(),
  })
  .refine(
    (data) => data.templateId || data.subject,
    { message: 'Either subject or templateId must be provided', path: ['subject'] }
  );

export const createTemplateSchema = z.object({
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  name: z.string().min(2, 'Name is required'),
  subject: z.string().min(2, 'Subject is required'),
  htmlTemplate: z.string().min(5, 'HTML template is required'),
  textTemplate: z.string().optional(),
  variables: z.array(z.string()).optional(),
  isActive: z.boolean().optional().default(true),
});

export const updateTemplateSchema = createTemplateSchema.partial().omit({ slug: true });

export const loginSchema = z.object({
  email: z.string().email('Valid email address required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const queryNotificationSchema = z.object({
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
  status: z.string().optional(),
  search: z.string().optional(),
  recipient: z.string().optional(),
});
