import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { registerRoutes } from './routes/index.js';
import { AppError } from './utils/errors.js';

export async function buildServer() {
  const fastify = Fastify({
    logger: false, // Using custom pino logger instance
    disableRequestLogging: false,
  });

  // 1. CORS Setup
  await fastify.register(cors, {
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // 2. Rate Limiting Setup (100 requests per minute)
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // 3. JWT Setup
  await fastify.register(jwt, {
    secret: env.JWT_SECRET,
  });

  // 4. Swagger / OpenAPI Documentation Setup
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'NotifyFlow REST API',
        description: 'Asynchronous Email Delivery & Notification Platform Documentation',
        version: '1.0.0',
      },
      servers: [{ url: `http://localhost:${env.PORT}` }],
      components: {
        securitySchemes: {
          apiKeyAuth: {
            type: 'apiKey',
            name: 'x-api-key',
            in: 'header',
          },
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });

  // 5. Register Application Routes
  await registerRoutes(fastify);

  // 6. Centralized Error Handler
  fastify.setErrorHandler((error, request, reply) => {
    logger.error({ error: error.message, stack: error.stack, url: request.url }, 'Request Error');

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
    }

    if (error.validation) {
      return reply.status(422).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Input validation failed',
          details: error.validation,
        },
      });
    }

    const statusCode = error.statusCode || 500;
    return reply.status(statusCode).send({
      success: false,
      error: {
        code: statusCode === 429 ? 'RATE_LIMITED' : 'INTERNAL_SERVER_ERROR',
        message: error.message || 'An internal server error occurred',
      },
    });
  });

  return fastify;
}

export async function startServer() {
  try {
    const server = await buildServer();
    await server.listen({ port: env.PORT, host: env.HOST });
    logger.info(`🚀 NotifyFlow API Server running at http://${env.HOST}:${env.PORT}`);
    logger.info(`📚 Interactive OpenAPI Docs available at http://${env.HOST}:${env.PORT}/docs`);

    const shutdown = async () => {
      logger.info('Shutting down server gracefully...');
      await server.close();
      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err: any) {
    logger.fatal({ error: err.message }, 'Failed to start API server');
    process.exit(1);
  }
}

// Auto-run if main entrypoint
if (process.argv[1]?.includes('server')) {
  startServer();
}
