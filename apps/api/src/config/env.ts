import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load .env from root or local app directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  CORS_ORIGIN: z.string().default('*'),
  JWT_SECRET: z.string().min(16).default('notifyflow_super_secret_jwt_key_change_in_production_32chars'),
  ADMIN_EMAIL: z.string().email().default('admin@notifyflow.io'),
  ADMIN_PASSWORD: z.string().default('AdminSecurePass123!'),
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/notifyflow?schema=public'),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional().default(''),
  QUEUE_NAME: z.string().default('email-notifications'),
  RESEND_API_KEY: z.string().default('re_mock_key'),
  DEFAULT_FROM_EMAIL: z.string().email().default('notifications@notifyflow.io'),
  DEFAULT_FROM_NAME: z.string().default('NotifyFlow System'),
  RESEND_WEBHOOK_SECRET: z.string().default('whsec_mock_resend_secret_key_12345'),
  GITHUB_WEBHOOK_SECRET: z.string().default('ghsec_mock_github_secret_key_12345'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid Environment Variables Configuration:', parsedEnv.error.format());
  throw new Error('Environment variable validation failed');
}

export const env = parsedEnv.data;
