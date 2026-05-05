import express from 'express';
import cors from 'cors';

import { env } from './config/env.js';
import { httpLogger, logger } from './middleware/logger.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { db } from './lib/db.js';
import { redis } from './lib/redis.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { HealthCheck } from '@workspace/types';

const app = express();
const port = env.PORT;

// Middleware
app.use(cors());
app.use(express.json());
app.use(httpLogger);

// Routes
app.use('/api/auth', authRoutes);

// Health Check
app.get('/api/health', async (_req, res) => {
  let dbStatus = 'ok';
  let redisStatus = 'ok';

  try {
    await db.$queryRaw`SELECT 1`;
  } catch (error) {
    dbStatus = 'error';
  }

  try {
    if (redis.status !== 'ready') {
      redisStatus = 'error';
    } else {
      await redis.ping();
    }
  } catch (error) {
    redisStatus = 'error';
  }

  const status = dbStatus === 'ok' && redisStatus === 'ok' ? 'ok' : 'error';

  const health: HealthCheck = {
    status,
    message: status === 'ok' ? 'All systems operational' : 'Degraded performance',
    timestamp: new Date().toISOString(),
  };

  res.status(status === 'ok' ? 200 : 503).json(health);
});

// Root
app.get('/', (_req, res) => {
  res.json({ message: 'Relay API is running' });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const server = app.listen(port, () => {
  logger.info(`Server listening on port ${port}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    logger.info('HTTP server closed');
    await db.$disconnect();
    redis.disconnect();
    process.exit(0);
  });
});
