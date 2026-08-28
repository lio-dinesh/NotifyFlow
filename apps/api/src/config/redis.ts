import Redis from 'ioredis';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const redisConnection = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
});

let isRedisConnected = false;

redisConnection.on('connect', () => {
  isRedisConnected = true;
  logger.info(`[Redis] Connected to ${env.REDIS_HOST}:${env.REDIS_PORT}`);
});

redisConnection.on('error', (err) => {
  isRedisConnected = false;
  logger.warn({ error: err.message }, '[Redis] Connection issue or offline');
});

export const getRedisStatus = async (): Promise<boolean> => {
  try {
    if (redisConnection.status === 'ready' || redisConnection.status === 'connect') {
      const ping = await redisConnection.ping();
      return ping === 'PONG';
    }
    await redisConnection.connect();
    return true;
  } catch (err) {
    return false;
  }
};
