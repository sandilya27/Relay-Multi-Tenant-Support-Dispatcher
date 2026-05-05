import { Redis } from 'ioredis';
import { env } from '../config/env.js';

// Prevent multiple Redis Client instances in development (hot reload)
const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

export const redis =
  globalForRedis.redis ??
  new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null, // Required by BullMQ
  });

if (env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis;
}
